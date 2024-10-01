import { ProxyBase } from "../../../api/proxyBase";

export class BucketsService extends ProxyBase {
  async getBuckets(): Promise<string[]> {
    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(this.createUrl('buckets'), options);
    const data: {name: string}[] = await response.json();
    return data.map(t => t.name);
  }
}

export const bucketsService: BucketsService = new BucketsService();