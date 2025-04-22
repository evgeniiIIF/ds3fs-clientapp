import { ProxyBase } from "@core/api";
import { keyCloakService } from "@core/auth";
import { Bucket } from "@storage/models/bucket.model";

export class BucketsService extends ProxyBase {
  async getBuckets(): Promise<Bucket[]> {
    await keyCloakService.checkAuth();
    
    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(this.createUrl("buckets"), options)
      .then((response) => {
        return this.getResponseData<Bucket[]>(response);
      })
      .catch(() => {
        return this.getErrorResult<Bucket[]>("error");
      });

    if (!response.success) {
      alert(response.message);
    }

    const data = response.success && response.data ? response.data : [];
    return data;
  }
}

export const bucketsService: BucketsService = new BucketsService();
