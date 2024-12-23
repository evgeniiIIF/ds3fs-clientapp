import { ProxyBase } from "@core/api";

export class BucketsService extends ProxyBase {
  async getBuckets(): Promise<string[]> {
    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(this.createUrl("buckets"), options)
      .then((response) => {
        return this.getResponseData<{ name: string }[]>(response);
      })
      .catch(() => {
        return this.getErrorResult<{ name: string }[]>("error");
      });

    if (!response.success) {
      alert(response.message);
    }

    const data = response.success && response.data ? response.data : [];
    return data.map((t) => t.name);
  }
}

export const bucketsService: BucketsService = new BucketsService();
