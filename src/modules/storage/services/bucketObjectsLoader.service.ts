import { BucketContainer } from "@storage/models";
import { storageService } from "@storage/services";

export class BucketObjectsLoaderService {
  public async listObjects2(
    bucketId: string,
    prefix: string,
    recursive: boolean = false,
    startAfter: string = ""
  ): Promise<BucketContainer> {
    const data = await storageService.listObjects(bucketId, prefix, recursive, startAfter);
    return data;
  }
}

export const bucketObjectsLoaderService: BucketObjectsLoaderService =
  new BucketObjectsLoaderService();
