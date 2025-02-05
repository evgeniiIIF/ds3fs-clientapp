import { ProxyBase } from "@core/api";

export class MediaProxyService extends ProxyBase {
  createVideoUrl(bucketId: string, fileFullName: string, versionId?: string) {
    return this.createUrl(`media/video/${bucketId}?prefix=${fileFullName}${versionId ? "&versionId=" + versionId : ""}`);
  }
}

export const mediaProxyService: MediaProxyService = new MediaProxyService();