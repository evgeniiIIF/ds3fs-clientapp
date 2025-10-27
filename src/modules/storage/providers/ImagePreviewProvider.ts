import { storageService } from "@storage/services";
import { BucketFileInfo } from "@storage/models";
import { PreviewProvider, PreviewUrlResponse } from "./PreviewProvider";

export class ImagePreviewProvider extends PreviewProvider {
  protected allowedMimeTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];

  async getPreviewUrl(fileInfo: BucketFileInfo, fileVersionId?: string): Promise<PreviewUrlResponse> {
    const response = await storageService.getFileContent(
      fileInfo.bucket,
      fileInfo.prefix,
      fileVersionId ?? fileInfo.fileVersionId,
    );
    const blob = await response.blob();
    return {
      url: URL.createObjectURL(blob),
      status: response.status
    };
  }
}
