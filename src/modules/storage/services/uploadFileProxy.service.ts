import { ProxyBase } from "@core/api";
import { BucketFileModel, UploadFile, UploadFileState } from "@storage/models";

export enum UploadFileWarningEnum {
  None = 0,
  FileModified = 1,
}

export interface PutObjectPayloadResult {
  payload: BucketFileModel;
  sessionDate: string;
  warning: UploadFileWarningEnum;
}

interface PutObjectResponseModel {
  isSuccess: boolean;
  error: string;
  payloadResult: PutObjectPayloadResult;
}

export class UploadFileProxyService extends ProxyBase {
  async uploadFile(
    uploadFile: UploadFile,
    successFunc: (uploadFile: UploadFile, payload: BucketFileModel) => void,
    errorFunc: (uploadFile: UploadFile) => void,
    uploadingFunc: (uploadFile: UploadFile, percents: number) => void
  ) {
    try {
      var fdata = new FormData();
      fdata.append("file", uploadFile.file);

      const xhr = new XMLHttpRequest();
      uploadFile.xhr = xhr;
      const result = await new Promise<PutObjectResponseModel>((resolve) => {
        xhr.upload.addEventListener("progress", (event) => {
          if (event.lengthComputable) {
            const value = (event.loaded / event.total) * 100;
            uploadingFunc(uploadFile, value);
          }
        });
        xhr.addEventListener("loadend", () => {
          if (xhr.responseText && xhr.status === 200) {
            const result: PutObjectResponseModel = JSON.parse(xhr.responseText);
            resolve(result);
          } else {
            resolve({ isSuccess: false, error: "error", payloadResult: {} as PutObjectPayloadResult });
          }
        });

        xhr.addEventListener("abort", () => {
          uploadFile.state = UploadFileState.Cancel;
          errorFunc(uploadFile);
        });

        xhr.open("PUT", this.createUrl(`objects/putObject/${uploadFile.bucketName}?name=${uploadFile.objectKey}`), true);

        const authHeader = this.getHeader();
        xhr.setRequestHeader(authHeader.header, authHeader.value);
        xhr.send(fdata);
      });
      if (result.isSuccess) {
        uploadFile.state = UploadFileState.Success;
        successFunc(uploadFile, result.payloadResult.payload);
      } else {
        if (uploadFile.state === UploadFileState.Progress) {
          uploadFile.state = UploadFileState.Error;
          uploadFile.error = result.error ?? "";
          errorFunc(uploadFile);
        }
      }
    } catch (e) {
      uploadFile.state = UploadFileState.Error;
      uploadFile.error = (e as Error)?.message ?? "";
      errorFunc(uploadFile);
    }
  }
}

export const uploadFileProxyService: UploadFileProxyService = new UploadFileProxyService();
