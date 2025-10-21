/* eslint-disable no-console */
import { BucketFileModel, UploadFile, UploadFileState } from "@storage/models";
import { storageService, uploadFileProxyService } from "@storage/services";
import { Observable } from "@share/hooks";
import { joinPaths } from "@share/helpers";

export declare type UploadEvent = {
  file: BucketFileModel | undefined;
}

export interface FileWithPath extends File {
  readonly path?: string;
  readonly handle?: FileSystemFileHandle;
  readonly relativePath?: string;
}

const FILES_TO_IGNORE = [
  // Thumbnail cache files for macOS and Windows
  ".DS_Store", // macOs
  "Thumbs.db"  // Windows
];

type FileArray = Array<FileValue>
type FileValue = FileWithPath | FileArray[];

export class UploadFileService {
  public readonly uploads = new Observable<UploadFile[]>([]);
  public showUploadingPanel = new Observable<boolean>(false);

  public uploadDataEvent = new Observable<UploadEvent>({ file: undefined });

  private checkUploadFilesQueueInterval?: NodeJS.Timeout | undefined;
  private readonly maxUploads: number = 30;

  setUploadingPanelState(value: boolean) {
    this.showUploadingPanel.set(value);
  }

  abortDownload(id: string) {
    const uploadFile = this.uploads.get().find((item) => item.id === id);
    if (uploadFile) {
      uploadFile.state = UploadFileState.Cancel;
      this.changeUploadFile(uploadFile);
      uploadFile.xhr?.abort();
    }
  }

  retryFileUpload(id: string, hasUploadConfirmation: boolean = false) {
    const uploadFile = this.uploads.get().find((item) => item.id === id);
    if (uploadFile) {
      uploadFile.state = UploadFileState.Prepare;
      uploadFile.hasUploadConfirmation = hasUploadConfirmation;
      this.changeUploadFile(uploadFile);
      //
      this.runInterval();
    }
  }

  private addUpload(uploadFile: UploadFile) {
    this.uploads.set([...this.uploads.get(), uploadFile]);
  }

  private changeUploadFile(uploadFile: UploadFile) {
    const uploads = this.uploads.get();
    const item = uploads.find((t) => t.id === uploadFile.id);
    if (item) {
      const index = uploads.indexOf(item);
      this.uploads.set([
        ...uploads.slice(0, index),
        { ...uploadFile },
        ...uploads.slice(index + 1),
      ]);
    }
  }

  private uploadQueueFiles(): boolean {
    const uploads = this.uploads.get();

    const waitUploads = uploads.filter(t => t.state === UploadFileState.Prepare || t.state === UploadFileState.Progress);

    if (waitUploads.length === 0) {
      return false;
    }

    const actualUploads = uploads.filter(t => t.state === UploadFileState.Progress);

    const availableSlots = this.maxUploads - actualUploads.length;
    if (availableSlots > 0) {
      const queueUploads = uploads.filter(t => t.state === UploadFileState.Prepare);

      for (let i = 0; i < Math.min(queueUploads.length, availableSlots); i++) {
        const file = queueUploads[i];
        this.uploadFileFunc(file,
          (uploadedFile: BucketFileModel) => {
            // success
            this.uploadDataEvent.set({ file: uploadedFile });
          },
          () => {
            // error
          }
        );
      }
    }

    return true;
  }

  public uploadFiles(bucketName: string, prefix: string, files: FileWithPath[], bucketIsVersioning: boolean) {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      const fileName = file.name;
      const objectKey = joinPaths([prefix, file.path ? file.path : fileName], true);

      const uploadFile: UploadFile = {
        id: objectKey + new Date().getTime(),
        name: fileName,
        bucketName: bucketName,
        prefix: prefix,
        objectKey: objectKey,
        state: UploadFileState.Prepare,
        percents: 0,
        file: file,
        hasUploadConfirmation: false,
        bucketIsVersioning: bucketIsVersioning
      };

      this.addUpload(uploadFile);
    }

    this.runInterval();
  }

  public noIgnoredFiles(files: FileWithPath[]) {
    return files.filter(file => FILES_TO_IGNORE.indexOf(file.name) === -1);
  }

  async getDataTransferFiles(dt: DataTransfer, type: string) {
    if (dt.items) {
      const items = this.fromList<DataTransferItem>(dt.items)
        .filter(item => item.kind === "file");
      // According to https://html.spec.whatwg.org/multipage/dnd.html#dndevents,
      // only 'dragstart' and 'drop' has access to the data (source node)
      if (type !== "drop") {
        return items;
      }
      const files = await Promise.all(items.map((item) => this.toFilePromises(item)));
      return this.noIgnoredFiles(this.flatten<FileWithPath>(files));
    }

    return this.createFileList(this.fromList<FileWithPath>(dt.files).map(file => this.toFileWithPath(file)));
  }

  createFileList(files: File[]): FileList {
    const dataTransfer = new DataTransfer();
    files = this.noIgnoredFiles(files);

    files.forEach(file => {
      dataTransfer.items.add(file);
    });

    return dataTransfer.files;
  }

  createDataTransfer(files: File[]): DataTransfer {
    const dataTransfer = new DataTransfer();

    files.forEach(file => {
      dataTransfer.items.add(file);
    });

    return dataTransfer;
  }

  fromList<T>(items: DataTransferItemList | FileList | null): T[] {
    if (items === null) {
      return [];
    }

    const files = [];

    // tslint:disable: prefer-for-of
    for (let i = 0; i < items.length; i++) {
      const file = items[i];
      files.push(file);
    }

    return files as any;
  }

  flatten<T>(items: any[]): T[] {
    return items.reduce((acc, files) => [
      ...acc,
      ...(Array.isArray(files) ? this.flatten(files) : [files])
    ], []);
  }

  toFilePromises(item: DataTransferItem) {
    if (typeof item.webkitGetAsEntry !== "function") {
      return this.fromDataTransferItem(item);
    }

    const entry = item.webkitGetAsEntry();

    // Safari supports dropping an image node from a different window and can be retrieved using
    // the DataTransferItem.getAsFile() API
    // NOTE: FileSystemEntry.file() throws if trying to get the file
    if (entry && entry.isDirectory) {
      return this.fromDirEntry(entry) as any;
    }

    return this.fromDataTransferItem(item, entry);
  }

  async fromEntry(entry: any) {
    return entry.isDirectory ? this.fromDirEntry(entry) : this.fromFileEntry(entry);
  }

  fromDirEntry(entry: any) {
    const reader = entry.createReader();

    return new Promise<FileArray[]>((resolve, reject) => {
      const entries: Promise<FileValue[]>[] = [];

      const readEntries = () => {
        reader.readEntries(async (batch: any[]) => {
          if (!batch.length) {
            try {
              const files = await Promise.all(entries);
              resolve(files);
            } catch (err) {
              reject(err);
            }
          } else {
            const items = Promise.all(batch.map(item => this.fromEntry(item)));
            entries.push(items);

            readEntries();
          }
        }, (err: any) => {
          reject(err);
        });
      };

      readEntries();
    });
  }

  async fromFileEntry(entry: any) {
    return new Promise<FileWithPath>((resolve, reject) => {
      entry.file((file: FileWithPath) => {
        const fwp = this.toFileWithPath(file, entry.fullPath);
        resolve(fwp);
      }, (err: any) => {
        reject(err);
      });
    });
  }

  async fromDataTransferItem(item: DataTransferItem, entry?: FileSystemEntry | null) {
    if (globalThis.isSecureContext && typeof (item as any).getAsFileSystemHandle === "function") {
      const h = await (item as any).getAsFileSystemHandle();
      if (h === null) {
        throw new Error(`${item} is not a File`);
      }
      if (h !== undefined) {
        const file = await h.getFile();
        file.handle = h;
        return this.toFileWithPath(file);
      }
    }
    const file = item.getAsFile();
    if (!file) {
      throw new Error(`${item} is not a File`);
    }
    const fwp = this.toFileWithPath(file, entry?.fullPath ?? undefined);
    return fwp;
  }

  toFileWithPath(file: FileWithPath, path?: string, h?: FileSystemHandle): FileWithPath {
    const { webkitRelativePath } = file;
    const p = typeof path === "string"
      ? path
      : typeof webkitRelativePath === "string" && webkitRelativePath.length > 0
        ? webkitRelativePath
        : `./${file.name}`;
    if (typeof file.path !== "string") { // on electron, path is already set to the absolute path
      this.setObjProp(file, "path", p);
    }
    if (h !== undefined) {
      Object.defineProperty(file, "handle", {
        value: h,
        writable: false,
        configurable: false,
        enumerable: true
      });
    }
    // Always populate a relative path so that even electron apps have access to a relativePath value
    this.setObjProp(file, "relativePath", p);
    return file;
  }

  setObjProp(f: FileWithPath, key: string, value: string) {
    Object.defineProperty(f, key, {
      value,
      writable: false,
      configurable: false,
      enumerable: true
    });
  }

  //ToDo: не должно быть функций, так как ХЗ кто их вызывает, должен быть подписчик.
  private runInterval = () => {
    if (!this.checkUploadFilesQueueInterval) {
      this.checkUploadFilesQueueInterval = setInterval(() => {
        try {
          const result = this.uploadQueueFiles();
          if (!result) {
            clearInterval(this.checkUploadFilesQueueInterval);
            this.checkUploadFilesQueueInterval = undefined;
          }
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error(e);
        }
      }, 1000);
    }
  };

  private async uploadFileFunc(uploadFile: UploadFile, successFunc: (payload: BucketFileModel) => void, errorFunc: () => void) {
    const changeUploadFile = (uploadFile: UploadFile) => {
      this.changeUploadFile(uploadFile);
    };

    uploadFile.state = UploadFileState.Progress;
    changeUploadFile(uploadFile);

    const successFunction = (uploadFile: UploadFile, payload: BucketFileModel) => {
      changeUploadFile(uploadFile);
      if (successFunc) {
        successFunc(payload);
      }
    };

    const errorFunction = (uploadFile: UploadFile) => {
      changeUploadFile(uploadFile);
      if (errorFunc) {
        errorFunc();
      }
    };

    const uploadingFunction = (uploadFile: UploadFile, percents: number) => {
      uploadFile.percents = percents;
      changeUploadFile(uploadFile);
    };

    if (!uploadFile.hasUploadConfirmation && !uploadFile.bucketIsVersioning) {
      const result = await storageService.checkFileExists(uploadFile.bucketName, uploadFile.objectKey);
      if (!result.isSuccess) {
        uploadFile.state = UploadFileState.Error;
      } else if (result.exists) {
        uploadFile.state = UploadFileState.WaitingConfirmation;
      }

      if (!result.isSuccess || result.exists) {
        errorFunction(uploadFile);
        return;
      }
    }

    const fileReader = new FileReader();
    fileReader.onload = async function (event: ProgressEvent<FileReader>) {
      if (event.target && event.target.readyState === FileReader.DONE) {
        await uploadFileProxyService.uploadFile(
          uploadFile,
          successFunction,
          errorFunction,
          uploadingFunction
        );
      }
    };

    fileReader.onerror = function () {
      console.error(fileReader.error);
      fileReader.abort();
      uploadFile.state = UploadFileState.Error;
      changeUploadFile(uploadFile);
    };

    fileReader.readAsArrayBuffer(uploadFile.file);
  }

  removeUpload(uploadFile: UploadFile) {
    this.uploads.set(this.uploads.get().filter((t) => t.id !== uploadFile.id));
  }

  removeFinished() {
    this.uploads.set(
      this.uploads.get()
        .filter(
          (t) =>
            t.state !== UploadFileState.Success &&
            t.state !== UploadFileState.Error &&
            t.state !== UploadFileState.Cancel
        )
    );
  }
}

export const uploadFileService: UploadFileService = new UploadFileService();
