import { ProxyBase } from "@core/api";
import { BucketFileModel, UploadFile, UploadFileState } from "@storage/models";
import { createBucketFile } from "@storage/slices/bucketObjects/bucketObjects-action";
import { store } from "@storage/slices/store";

export enum UploadFileWarningEnum {
  None = 0,
  FileModified = 1,
}

export enum UplaodFileOptionsEnum {
  None = 0,
  Rewrite = 1,
  NewVersion = 2,
}

export interface PutObjectPayloadResult {
  payload: (BucketFileModel & { versionId: string });
  sessionDate: string;
  warning: UploadFileWarningEnum;
}

export interface PutObjectResponseModel {
  isSuccess: boolean;
  error: string;
  payloadResult: PutObjectPayloadResult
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
          const responseText = xhr.responseText;
          if (responseText) {
            const response: PutObjectResponseModel = JSON.parse(responseText);
            if (xhr.responseText && xhr.status === 200) {
              resolve(response);
            } else {
              resolve(response ? response : ({ isSuccess: false, error: "error" } as PutObjectResponseModel));
            }
          }
        });

        xhr.addEventListener("abort", () => {
          uploadFile.state = UploadFileState.Cancel;
          errorFunc(uploadFile);
        });

        const queryObjectName = encodeURIComponent(uploadFile.objectKey);

        xhr.open("PUT", this.createUrl(`objects/putObject/${uploadFile.bucketName}?name=${queryObjectName }`), true);

        const authHeader = this.getHeader();
        xhr.setRequestHeader(authHeader.header, authHeader.value);
        xhr.send(fdata);
      });

      if (result.isSuccess) {
        uploadFile.state = UploadFileState.Success;
        successFunc(uploadFile, result.payloadResult.payload);
        store.dispatch(createBucketFile(result.payloadResult.payload));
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


  createSaveTextDoc(bucketId: string, fileFullName: string, versionId?: string) {
    return this.createUrl(`Objects/PutObject/${bucketId}?name=${fileFullName}${versionId ? "&versionId=" + versionId : ""}`);
  }

  async saveTextContent(text: string, bucketId: string, fileFullName: string, versionId: string, editDate: string, options: UplaodFileOptionsEnum) {
    return new Promise((resolve: (result: PutObjectPayloadResult) => void, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", this.createSaveTextDoc(bucketId, fileFullName, versionId), true);
      xhr.onload = function () {
        if (xhr.responseText && xhr.status === 200) {
          const result: PutObjectResponseModel = JSON.parse(xhr.responseText);
          resolve(result.payloadResult);
        } else {
          reject({
            status: xhr.status,
            statusText: xhr.statusText
          });
        }
      };

      xhr.onerror = function () {
        reject({
          status: xhr.status,
          statusText: xhr.statusText
        });
      };
      const authHeader = this.getHeader();
      xhr.setRequestHeader(authHeader.header, authHeader.value);
      const blob = new Blob([text], { type: "text/plain" });
      const file = new File([blob], fileFullName, { type: "text/plain" });

      const formData = new FormData();
      formData.append("File", file);
      formData.append("EditDate", editDate);
      formData.append("Options", options.toString());
      xhr.send(formData);
    });

  }
}

export const uploadFileProxyService: UploadFileProxyService = new UploadFileProxyService();
