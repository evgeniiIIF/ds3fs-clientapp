import { ProxyBase } from "@core/api";
import { keyCloakService } from "@core/auth";
import { BucketContainer, BucketFileInfo } from "@storage/models";

export class StorageService extends ProxyBase {
  async listObjects(
    bucketId: string,
    prefix: string,
    recursive: boolean,
    startAfter: string
  ): Promise<BucketContainer> {
    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(`objects/listObjects/${bucketId}?prefix=${prefix}`),
      options
    );
    return await response.json();
  }

  private async _removeObjects(bucketId: string, objects: string[]) {
    keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify({ objects });
    await fetch(this.createUrl(`objects/removeObjects/${bucketId}`), options);
  }

  async removeObjects(bucketId: string, objects: string[]) {
    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify({ objects });
    await fetch(this.createUrl(`objects/removeObjects/${bucketId}`), options);
  }

  async getFileInfo(
    bucket: string,
    fileFullName: string
  ): Promise<BucketFileInfo> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(`objects/fileInfo/${bucket}?name=${fileFullName}`),
      options
    );
    const file: BucketFileInfo = await response.json();
    file.bucket = bucket;
    return file;
  }

  async downloadFile(bucketId: string, fileFullName: string, versionId?: string) {
    const options: RequestInit = this.createRequestOptions();
    return await fetch(
      this.createUrl(`objects/download/${bucketId}?name=${fileFullName}${versionId ? "&versionId=" + versionId : ""}`),
      options
    );
  }

  async createFolder(bucketId: string, folderFullName: string) {
    const options: RequestInit = this.createRequestOptions("POST");
    return await fetch(
      this.createUrl(`objects/CreateFolder/${bucketId}?name=${folderFullName}`),
      options
    );
  }

  async getFileVersion(
    bucket: string,
    fileFullName: string
  ): Promise<BucketFileInfo[]> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(`objects/fileVersions/${bucket}?name=${fileFullName}`),
      options
    );
    const file: BucketFileInfo[] = await response.json();
    return file;
  }
  
  async searchObjects(
    bucketId: string,
    searchString: string
  ): Promise<BucketContainer> {
    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(
        `objects/SearchObjects/${bucketId}?searchString=${encodeURIComponent(searchString)}`
      ),
      options
    );
    return await response.json();
  }
}

export const storageService: StorageService = new StorageService();
