import { BucketFileInfo } from "@storage/models";
import { PreviewProvider } from "./PreviewProvider";

export class VideoPreviewProvider implements PreviewProvider {
  isValid(mimeType: string): boolean {
    return ["video/mp4"].includes(
      mimeType
    );
  }

  async getPreviewUrl(fileInfo: BucketFileInfo): Promise<string> {
    return "ASasassa";
  }
}
