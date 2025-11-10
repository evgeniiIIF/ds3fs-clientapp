import { ProxyBase, ResponseResult } from "@core/api";
import { keyCloakService } from "@core/auth";
import { BucketContainer, BucketFileInfo, BucketFileVersionInfo } from "@storage/models";
import { BaseResponseModel } from "@storage/models/response/baseResponseModel";
import { CheckFileExistsResult } from "@storage/models/response/checkFileExistsResult";
import { IRenameFolderResult } from "@storage/models/response/renameFolderResult";
import { fileSizeTypeDefault, ISearchParams } from "@storage/slices/bucketObjects/bucketObjects-types";

export class StorageService extends ProxyBase {

  async listObjects(bucketId: string, prefix: string): Promise<BucketContainer> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(this.createUrl(`objects/listObjects/${bucketId}?prefix=${prefix}`), options)
      .then(async res => this.processResponse(res));
    return await (response !== null ? response.json() : { isSuccess: false });
  }

  async hierarchyObjects(bucketId: string, prefix: string): Promise<BucketContainer> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(this.createUrl(`objects/hierarchy/${bucketId}?prefix=${prefix}`), options)
      .then(async res => this.processResponse(res));

    return await (response !== null ? response.json() : { isSuccess: false });
  }

  async removeObjects(bucketId: string, objects: string[]): Promise<BaseResponseModel> {
    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify({ objects });
    const response = await fetch(this.createUrl(`objects/removeObjects/${bucketId}`), options)
      .then(async res => this.processResponse(res));
    return response !== null ? response.json() : { isSuccess: false };
  }

  private async renameFolder(bucketId: string, newFolderName: string, prefix?: string, folderId?: string) {
    const url = new URL(`${window.location.origin}${this.createUrl(`objects/renameFolder/${bucketId}`)}`);

    if (prefix) {
      url.searchParams.append("prefix", prefix);
    } else if (folderId) {
      url.searchParams.append("folderId", folderId);
    } else {
      throw new Error("renameFolder must have 1 of 2 required arguments: prefix or folderId");
    }

    const options: RequestInit = this.createRequestOptions("PUT");
    options.body = JSON.stringify({ newFolderName });
    
    const result: IRenameFolderResult = await fetch(url.toString(), options)
      .then(async res => await this.processResponse(res))
      .then(async res => await res.json());

    return result;
  }

  async renameFolderByPrefix(bucketId: string, prefix: string, newFolderName: string) {
    return await this.renameFolder(bucketId, newFolderName, prefix);
  }

  async renameFolderById(bucketId: string, folderId: string, newFolderName: string) {
    return await this.renameFolder(bucketId, newFolderName, undefined, folderId);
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

  async getFileInfo(bucket: string, fileFullName: string): Promise<ResponseResult<BucketFileInfo>> {
    await keyCloakService.checkAuth();

    const queryObjectName = encodeURIComponent(fileFullName);

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(`objects/fileInfo/${bucket}?name=${queryObjectName}`),
      options
    ).then(async res => this.processResponse(res));

    const result = await this.getResponseData<BucketFileInfo>(response);
    if (result.data) {
      result.data.bucket = bucket;
    }
    return result;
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

  async getFileContent(bucketId: string, fileFullName: string, fileVersionId?: string) {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    return await fetch(
      this.createUrl(`objects/content/${bucketId}?name=${fileFullName}${fileVersionId ? "&versionId=" + fileVersionId : ""}`),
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

  async getFileVersions(bucket: string, fileFullName: string): Promise<BucketFileVersionInfo[]> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(`objects/fileVersions/${bucket}?name=${fileFullName}`),
      options
    )
      .then(async res => this.processResponse(res));

    const file: BucketFileVersionInfo[] = await response.json();
    return file;
  }

  async searchObjects(bucketId: string, searchObject: ISearchParams): Promise<BucketContainer> {
    await keyCloakService.checkAuth();

    if (searchObject.fileSizeType === undefined) {
      searchObject.fileSizeType = fileSizeTypeDefault;
    }

    const options: RequestInit = this.createRequestOptions();

    const params = new URLSearchParams();
    if (searchObject.searchString) {
      params.append("searchString", searchObject.searchString);
    }
    if (searchObject.createdDateStart) {
      params.append("createdDateStart", searchObject.createdDateStart.toISOString());
    }
    if (searchObject.createdDateEnd) {
      params.append("createdDateEnd", searchObject.createdDateEnd.toISOString());
    }
    if (searchObject.fileSizeStart !== undefined) {
      params.append("FileSizeStart", (searchObject.fileSizeStart * searchObject.fileSizeType).toString());
    }
    if (searchObject.fileSizeEnd !== undefined) {
      params.append("FileSizeEnd", (searchObject.fileSizeEnd * searchObject.fileSizeType).toString());
    }
    if (searchObject.pageNumber !== undefined) {
      params.append("PageIndex", searchObject.pageNumber.toString());
    }
    if (searchObject.pageSize !== undefined) {
      params.append("PageSize", searchObject.pageSize.toString());
    }
    searchObject.tagNames?.forEach(tag => params.append("tagNames", tag));
    searchObject.extensionFiles?.forEach(extension => params.append("extensionFiles", extension));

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
