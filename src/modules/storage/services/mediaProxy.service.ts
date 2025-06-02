import { ProxyBase } from "@core/api";
import { keyCloakService } from "@core/auth";

export class MediaProxyService extends ProxyBase {
  createVideoUrl(bucketId: string, fileFullName: string, versionId?: string) {
    return this.createUrl(`media/video/${bucketId}?prefix=${fileFullName}${versionId ? "&versionId=" + versionId : ""}`);
  }

  createVideoLinkUrl(bucketId: string, fileFullName: string, versionId?: string) {
    return this.createUrl(`media/videoLink/${bucketId}?prefix=${fileFullName}${versionId ? "&versionId=" + versionId : ""}`);
  }

  async getVideoLinkUrl(bucketId: string, fileFullName: string, versionId?: string): Promise<string> {
    await keyCloakService.checkAuth();
    
    const options: RequestInit = this.createRequestOptions("GET");
    const response = await fetch(this.createVideoLinkUrl(bucketId, fileFullName, versionId), options)
      .then(async res => this.processResponse(res));
    return await response.text();
  }

  async getTextContent(previewUrl: string) {
    const text = await fetch(previewUrl)
      .then((res) => this.processResponse(res))
      .then(res => {
        const result = res.text();
        return result;
      });
    return text;
  }
}

export const mediaProxyService: MediaProxyService = new MediaProxyService();