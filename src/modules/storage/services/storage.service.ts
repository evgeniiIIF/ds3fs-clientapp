import { ProxyBase } from "../../../api/proxyBase";
import { BucketContainer, BucketFileInfo } from "../models/bucketObject.model";

export class StorageService extends ProxyBase {
  async listObjects(bucketId: string, prefix: string, recursive: boolean, startAfter: string): Promise<BucketContainer> {
    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(this.createUrl(`objects/listObjects/${bucketId}?prefix=${prefix}`), options);
    const data = await response.json();
    return data;
  }  

  async removeObjects(bucketId: string, objects: string[]) {
    const options: RequestInit = this.createRequestOptions('POST');
    options.body = JSON.stringify({objects});
    await fetch(this.createUrl(`objects/removeObjects/${bucketId}`), options);
  }

  async getFileInfo(bucketId: string, fileFullName: string): Promise<BucketFileInfo> {
    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(this.createUrl(`objects/fileInfo/${bucketId}?name=${fileFullName}`), options);
    return await response.json();
  }
}

export const storageService: StorageService = new StorageService();