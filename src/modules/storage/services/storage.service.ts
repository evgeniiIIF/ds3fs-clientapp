import { ProxyBase } from "../../../api/proxyBase";
import mc from "../../../share/mc";
import { Observable } from "../../../share/hooks/observable";
import { BucketFileInfo } from "../models/bucketObject.model";

export enum UploadFileState {
  Prepare = "Prepare",
  Progress = "Progress",
  Success = "Success",
  Cancel = "Cancel",
  Error = "Error"
}

export interface UploadFile {
  id: string;
  name: string;
  objectKey: string;
  state: UploadFileState;
  etag?: string;
}

export class StorageService extends ProxyBase {
  public readonly uploads = new Observable<UploadFile[]>([]);
  public showUploadingPanel = new Observable<boolean>(false);

  setUploadingPanelState(value: boolean) {
    this.showUploadingPanel.set(value);
  }
  
  private addUpload(uploadFile: UploadFile) {
    this.uploads.set([...this.uploads.get(), uploadFile]);
  }

  private changeUploadFile(uploadFile: UploadFile) {
    const uploads = this.uploads.get();
    const item = uploads.find(t => t.id === uploadFile.id);
    if (item) {
      const index = uploads.indexOf(item);
      this.uploads.set([...uploads.slice(0, index), {...uploadFile}, ...uploads.slice(index + 1)]);
    }
  }

  uploadFile(bucketName: string, prefix: string, fileToUpload: File, successFunc: () => void, errorFunc: () => void) {
    const fileName = fileToUpload.name;
    const objectKey = prefix ? `${prefix}${fileName}` : fileName;

    const uploadFile: UploadFile = {
      id: objectKey + (new Date()).getTime(),
      name: fileName,
      objectKey: objectKey,
      state: UploadFileState.Prepare
    }

    this.addUpload(uploadFile);

    const contentType = fileToUpload.type;

    const self = this;
    const changeUploadFile = (uploadFile: UploadFile) => {
      self.changeUploadFile(uploadFile);
    };

    const fileReader = new FileReader()
    fileReader.onload = async function (event: ProgressEvent<FileReader>) {
      if (event.target && event.target.readyState === FileReader.DONE) {
        const uint = new Uint8Array(event.target.result as any);

        uploadFile.state = UploadFileState.Progress;
        changeUploadFile(uploadFile);

        await mc.putObject(bucketName, objectKey, Buffer.from(uint), {
          'Content-Type': contentType                
        }, (err: any, objInfo: { etag: string, versionId: string }) => {
          if (err) {
            uploadFile.state = UploadFileState.Error;
            changeUploadFile(uploadFile);

            if (errorFunc) {              
              errorFunc();
            }
          } else {
            uploadFile.state = UploadFileState.Success;
            uploadFile.etag = objInfo.etag;
            changeUploadFile(uploadFile);

            if (successFunc) {
              successFunc();
            }
          }
        });
      }
    };

    fileReader.onerror = function () {
        fileReader.abort();
        uploadFile.state = UploadFileState.Error;
        changeUploadFile(uploadFile);
    };

    fileReader.readAsArrayBuffer(fileToUpload);
  }

  removeUpload(uploadFile: UploadFile) {
    this.uploads.set(this.uploads.get().filter(t => t.id !== uploadFile.id));
  }

  removeFinished() {
    this.uploads.set(this.uploads.get().filter(t => t.state !== UploadFileState.Success 
      && t.state !== UploadFileState.Error
      && t.state !== UploadFileState.Cancel
    ));
  }

  async removeObjects(bucket: string, objects: string[]) {
    await mc.removeObjects(bucket, objects);
  }

  async getFileInfo(bucketName: string, fileFullName: string): Promise<BucketFileInfo> {
    const info = await mc.statObject(bucketName, fileFullName);
    const tags = await mc.getObjectTagging(bucketName, fileFullName);

    const result: BucketFileInfo = {
      etag: info.etag,
      lastModified: info.lastModified,
      versionId: info.versionId,
      fullName: fileFullName,
      size: info.size,
      tags: tags && tags.length ? tags : [],
      metadata: info.metaData ? info.metaData : {}
    }

    return result;
  }
}

export const storageService: StorageService = new StorageService();