import { ProxyBase } from "../../../api/proxyBase";
import { UploadFile, UploadFileState } from "../models/uploadFile";

interface PutObjectResponseModel {
  isSuccess: boolean;
  error?: string;
  id?: string;
}

export class UploadFileProxyService extends ProxyBase {
  async uploadFile(
    bucketId: string,
    objectKey: string,
    file: File,    
    uploadFile: UploadFile,    
    successFunc: (uploadFile: UploadFile) => void,
    errorFunc: (uploadFile: UploadFile) => void,
    uploadingFunc: (uploadFile: UploadFile, percents: number) => void
    ) {
      try {
        var fdata = new FormData();
        fdata.append("file", file);

        const xhr = new XMLHttpRequest();
        const result = await new Promise<PutObjectResponseModel>((resolve) => {
          xhr.upload.addEventListener("progress", (event) => {
            if (event.lengthComputable) {              
              const value = event.loaded / event.total * 100;
              uploadingFunc(uploadFile, value);
            }
          });
          xhr.addEventListener("loadend", (event) => {
            if (xhr.responseText && xhr.status === 200) {
              const result: PutObjectResponseModel = JSON.parse(xhr.responseText);
              resolve(result);
            } else {
              resolve({ isSuccess: false });
            }
          });
          xhr.open("PUT", this.createUrl(`objects/putObject/${bucketId}?name=${objectKey}`), true);

          const authHeader =  this.getHeader();
          xhr.setRequestHeader(authHeader.header, authHeader.value );
          xhr.send(fdata);
        });

        if (result.isSuccess) {
          uploadFile.state = UploadFileState.Success;
          successFunc(uploadFile);
        } else {
          uploadFile.state = UploadFileState.Error;
          uploadFile.error = result.error ?? '';
          errorFunc(uploadFile);
        }
      } catch (e: any) {
        uploadFile.state = UploadFileState.Error;
        uploadFile.error = e?.message ?? '';
        errorFunc(uploadFile);
      }
  }
}

export const uploadFileProxyService: UploadFileProxyService = new UploadFileProxyService();