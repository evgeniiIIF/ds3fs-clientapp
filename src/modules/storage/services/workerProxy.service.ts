import { ProxyBase } from "@core/api";

export class WorkerService extends ProxyBase {
  async moveObject(bucketId: string, from: string, to: string): Promise<{ isSuccess: boolean; message?: string }> {
    const options: RequestInit = this.createRequestOptions("POST");

    const params = new URLSearchParams();
    params.append("from", from);
    params.append("to", to);

    const result = await fetch(this.createUrl(`objects/move/${bucketId}?${params}`), options)
      .then(async res => this.processResponse(res))
      .then(res => res.json());

    return { isSuccess: result.isSuccess ?? result.isSuccess, message: result.Message };
  }
}

export const workerService: WorkerService = new WorkerService();