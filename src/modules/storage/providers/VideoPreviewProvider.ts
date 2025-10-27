import { BucketFileInfo } from "@storage/models";
import { PreviewProvider, PreviewUrlResponse } from "./PreviewProvider";

export class VideoPreviewProvider extends PreviewProvider {
  protected allowedMimeTypes = ["video/mp4"];

  async getPreviewUrl(fileInfo: BucketFileInfo): Promise<PreviewUrlResponse> {
    return { url: "ASasassa", status: 200 };
  }
}
