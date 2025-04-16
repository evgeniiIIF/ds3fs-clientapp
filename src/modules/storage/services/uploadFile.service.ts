import { BucketFileModel, UploadFile, UploadFileState } from "@storage/models";
import { storageService, uploadFileProxyService } from "@storage/services";
import { Observable } from "@share/hooks";

export declare type UploadEvent = {
  file: BucketFileModel | undefined;
}
export class UploadFileService {
  public readonly uploads = new Observable<UploadFile[]>([]);
  public showUploadingPanel = new Observable<boolean>(false);

  public uploadDataEvent = new Observable<UploadEvent>({ file: undefined });
  
  //  ToDo: убрать этот признак в UploadFile
  public setBucketVersioning(value: boolean | undefined) {
    this.bucketIsVersioning = value;
  }
  private bucketIsVersioning: boolean | undefined = undefined;

  private checkUploadFilesQueueInterval?: NodeJS.Timeout | undefined;
  private readonly maxUploads: number = 3;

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
      this.runInterval((file: BucketFileModel) => {
        this.uploadDataEvent.set({ file });
      }, () => { });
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

  private uploadQueueFiles(fileUploadedFunc: (payload: BucketFileModel) => void): boolean {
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
            fileUploadedFunc(uploadedFile);
          },
          () => {
            // error
          }
        );
      }
    }

    return true;
  }

  public uploadFiles(bucketName: string, prefix: string, files: File[],
    fileUploadedFunc: (file: BucketFileModel) => void,
    finishFunc: () => void
  ) {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      const fileName = file.name;
      const objectKey = `${prefix}${fileName}`;

      const uploadFile: UploadFile = {
        id: objectKey + new Date().getTime(),
        name: fileName,
        bucketName: bucketName,
        prefix: prefix,
        objectKey: objectKey,
        state: UploadFileState.Prepare,
        percents: 0,
        file: file,
        hasUploadConfirmation: false
      };

      this.addUpload(uploadFile);
    }

    this.runInterval(fileUploadedFunc, finishFunc);
  }

  //ToDo: не должно быть функций, так как ХЗ кто их вызывает, должен быть подписчик.
  private runInterval = (fileUploadedFunc: (file: BucketFileModel) => void, finishFunc: () => void) => {
    if (!this.checkUploadFilesQueueInterval) {
      this.checkUploadFilesQueueInterval = setInterval(() => {
        try {
          const result = this.uploadQueueFiles(fileUploadedFunc);
          if (!result) {
            clearInterval(this.checkUploadFilesQueueInterval);
            this.checkUploadFilesQueueInterval = undefined;
            finishFunc();
          }
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error(e);
        }
      }, 1000);
    }
  }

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
    
    if (!uploadFile.hasUploadConfirmation && !this.bucketIsVersioning) {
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
