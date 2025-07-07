import { ProxyBase } from "@core/api";

interface ActionResponseModel {
  isSuccess: boolean;
  error: string;
  id: string;
}

interface CreateResponseModel {
  fileId: string;
  value: string;
  id: string;
}

export class TagsService extends ProxyBase {
  async setTags(
    bucketId: string,
    filePrefix: string,
    fileId: string,
    value: string,
    id?: string | undefined 
  ): Promise<CreateResponseModel> {
    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify({ 
      fileId,
      value,
      id
    });
    const response = await fetch(
      this.createUrl(`fileTags/${bucketId}?filePrefix=${filePrefix}`),
      options
    );
    return await response.json();
  }

  async deleteTags(
    tagIds: string[],
    bucketId: string,
    filePrefix: string
  ): Promise<ActionResponseModel> {
    const options: RequestInit = this.createRequestOptions("DELETE");
    options.body = JSON.stringify(tagIds);
    const response = await fetch(
      this.createUrl(`fileTags/${bucketId}?filePrefix=${filePrefix}`),
      options
    );
    return await response.json();
  }
}

export const tagsService: TagsService = new TagsService();
