import { BucketContainer } from "@storage/models";
import { storageService } from "@storage/services";

export class BucketObjectsLoaderService {
  public async listObjects(bucketId: string, prefix: string): Promise<BucketContainer> {
    const data = await storageService.listObjects(bucketId, prefix);
    return data;
  }
}

export const bucketObjectsLoaderService: BucketObjectsLoaderService = new BucketObjectsLoaderService();
