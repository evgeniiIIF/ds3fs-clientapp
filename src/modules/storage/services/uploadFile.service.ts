import { Observable } from "../../../share/hooks/observable";
import { uploadFileProxyService } from "./uploadFileProxy.service";
import { UploadFile, UploadFileState } from "../models/uploadFile";

export class UploadFileService {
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
      state: UploadFileState.Prepare,
      percents: 0
    }

    this.addUpload(uploadFile);    

    const self = this;
    const changeUploadFile = (uploadFile: UploadFile) => {
      self.changeUploadFile(uploadFile);
    };

    const successFunction = (uploadFile: UploadFile) => {
      changeUploadFile(uploadFile);
      if (successFunc) {
        successFunc();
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

    const fileReader = new FileReader()
    fileReader.onload = async function (event: ProgressEvent<FileReader>) {
      if (event.target && event.target.readyState === FileReader.DONE) {
        uploadFile.state = UploadFileState.Progress;
        changeUploadFile(uploadFile);        

        await uploadFileProxyService.uploadFile(
          bucketName,
          objectKey,          
          fileToUpload,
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
}

export const uploadFileService: UploadFileService = new UploadFileService();