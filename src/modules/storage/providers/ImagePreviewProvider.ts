import { storageService } from "@storage/services";
import { BucketFileInfo } from "@storage/models";
import { PreviewProvider } from "./PreviewProvider";

export class ImagePreviewProvider implements PreviewProvider {
  isValid(mimeType: string): boolean {
    return ["image/jpeg", "image/png", "image/gif", "image/webp"].includes(
      mimeType
    );
  }

  async getPreviewUrl(fileInfo: BucketFileInfo): Promise<string> {
    const response = await storageService.downloadFile(
      fileInfo.bucket,
      fileInfo.fullName
    );
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }
}
