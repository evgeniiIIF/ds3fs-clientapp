import { storageService } from "@storage/services";
import { BucketFileInfo } from "@storage/models";
import { PreviewProvider } from "./PreviewProvider";

export class SamplePreviewProvider extends PreviewProvider {
  protected allowedMimeTypes = ["application/pdf"];

  async getPreviewUrl(fileInfo: BucketFileInfo, fileVersionId?: string): Promise<string> {
    const response = await storageService.getFileContent(
      fileInfo.bucket,
      fileInfo.prefix,
      fileVersionId ?? fileInfo.fileVersionId,
    );
    const blob = await response.blob();
    if (!blob) {
      throw new Error("Failed to create blob from response.");
    }
    return URL.createObjectURL(blob);
  }
}
