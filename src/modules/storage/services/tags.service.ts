import { ProxyBase } from "@core/api";
import { TagsModel } from "@storage/models/tags.model";

interface ActionResponseModel {
  isSuccess: true;
  error: null;
}

export class TagsService extends ProxyBase {
  async setTags(
    bucketId: string,
    fileName: string,
    tags: TagsModel
  ): Promise<ActionResponseModel> {
    const options: RequestInit = this.createRequestOptions("PUT");
    options.body = JSON.stringify(tags);
    const response = await fetch(
      this.createUrl(`objects/${bucketId}/tags/?fileName=${fileName}`),
      options
    );
    return await response.json();
  }

  async deleteTags(
    bucketId: string,
    fileName: string,
    tags: TagsModel
  ): Promise<ActionResponseModel> {
    const options: RequestInit = this.createRequestOptions("DELETE");
    options.body = JSON.stringify(tags);
    const response = await fetch(
      this.createUrl(`objects/${bucketId}/tags/?fileName=${fileName}`),
      options
    );
    return await response.json();
  }
}

export const tagsService: TagsService = new TagsService();
