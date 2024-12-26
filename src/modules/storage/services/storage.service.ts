import { ProxyBase } from "@core/api";
import { keyCloakService } from "@core/auth";
import { BucketContainer, BucketFileInfo } from "@modules/models";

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
    console.log('testFile', bucket, fileFullName )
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

  async downloadFile(bucketId: string, fileFullName: string) {
    const options: RequestInit = this.createRequestOptions();
    return await fetch(
      this.createUrl(`objects/download/${bucketId}?name=${fileFullName}`),
      options
    );
  }

  async getFileVersion(
    bucket: string,
    fileFullName: string
  ): Promise<any> {
    console.log('testVer', bucket, fileFullName )
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(`objects/fileVersion/${bucket}?name=${fileFullName}`),
      options
    );
    const file: any = await response.json();
    file.bucket = bucket;
    return file;
  }
}

export const storageService: StorageService = new StorageService();
