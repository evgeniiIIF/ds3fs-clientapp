import { BucketFileInfo } from "@storage/models";
import { PreviewProvider } from "./PreviewProvider";

export class VideoPreviewProvider extends PreviewProvider {
  protected allowedMimeTypes = ["video/mp4"];

  async getPreviewUrl(fileInfo: BucketFileInfo): Promise<string> {
    return "ASasassa";
  }
}
