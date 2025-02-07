import { ProxyBase } from "@core/api";
import { keyCloakService } from "@core/auth";
import { BucketContainer, BucketFileInfo } from "@storage/models";
import { BaseResponseModel } from "@storage/models/response/baseResponseModel";
import { CheckFileExistsResult } from "@storage/models/response/checkFileExistsResult";

export class StorageService extends ProxyBase {

  private async processResponse(response: Response) {
    if (response.status === 403 || response.status === 401) {
      keyCloakService.processAccessDeniedRequest(response.status);
    }
    return response;
  }

  async listObjects(bucketId: string, prefix: string): Promise<BucketContainer> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(`objects/listObjects/${bucketId}?prefix=${prefix}`), options
    )
      .then(async res => this.processResponse(res));

    return await (response !== null ? response.json() : { isSuccess: false });
  }

  async removeObjects(bucketId: string, objects: string[]) {
    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify({ objects });
    await fetch(this.createUrl(`objects/removeObjects/${bucketId}`), options)
      .then(async res => this.processResponse(res));
  }

  async checkFileExists(bucket: string, fileFullName: string): Promise<CheckFileExistsResult> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(`objects/checkFileExists/${bucket}?name=${fileFullName}`),
      options
    )
      .then(async res => this.processResponse(res))
      .catch(() => {
        return null;
      });

    const result: CheckFileExistsResult = await (response !== null ? response.json() : { isSuccess: false });
    return result;
  }

  async getFileInfo(bucket: string, fileFullName: string): Promise<BucketFileInfo> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(`objects/fileInfo/${bucket}?name=${fileFullName}`),
      options
    )
      .then(async res => this.processResponse(res));

    const file: BucketFileInfo = await response.json();
    file.bucket = bucket;
    return file;
  }

  async downloadFile(bucketId: string, fileFullName: string, versionId?: string) {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    return await fetch(
      this.createUrl(`objects/download/${bucketId}?name=${fileFullName}${versionId ? "&versionId=" + versionId : ""}`),
      options
    )
      .then(async res => this.processResponse(res));
  }

  async createFolder(bucketId: string, folderPrefix: string) {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions("POST");
    return await fetch(
      this.createUrl(`objects/CreateFolder/${bucketId}?name=${folderPrefix}`),
      options
    )
      .then(async res => this.processResponse(res));
  }

  async getFileVersion(bucket: string, fileFullName: string): Promise<BucketFileInfo[]> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(`objects/fileVersions/${bucket}?name=${fileFullName}`),
      options
    )
      .then(async res => this.processResponse(res));

    const file: BucketFileInfo[] = await response.json();
    return file;
  }

  async searchObjects(bucketId: string, searchString: string): Promise<BucketContainer> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const searchObject = {
      searchString
    };

    const params = new URLSearchParams();
    params.append("searchString", searchObject.searchString);

    const response = await fetch(
      this.createUrl(`objects/SearchObjects/${bucketId}?${params.toString()}`),
      options
    )
      .then(async res => this.processResponse(res));

    return await response.json();
  }

  async restoreVersion(bucket: string, fileFullName: string, versionId: string): Promise<BaseResponseModel> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions("POST");
    const response = await fetch(
      this.createUrl(`objects/restoreVersion/${bucket}?name=${fileFullName}&versionId=${versionId}`),
      options
    )
      .then(async res => this.processResponse(res));

    const res: BaseResponseModel = await response.json();
    return res;
  }
}

export const storageService: StorageService = new StorageService();
