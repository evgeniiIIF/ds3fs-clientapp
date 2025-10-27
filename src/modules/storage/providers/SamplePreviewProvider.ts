import { storageService } from "@storage/services";
import { BucketFileInfo } from "@storage/models";
import { PreviewProvider, PreviewUrlResponse } from "./PreviewProvider";

export class SamplePreviewProvider extends PreviewProvider {
  protected allowedMimeTypes = ["application/pdf"];

  async getPreviewUrl(fileInfo: BucketFileInfo, fileVersionId?: string): Promise<PreviewUrlResponse> {
    const response = await storageService.getFileContent(
      fileInfo.bucket,
      fileInfo.prefix,
      fileVersionId ?? fileInfo.fileVersionId,
    );
    const blob = await response.blob();
    if (!blob) {
      throw new Error("Failed to create blob from response.");
    }
    return {
      url: URL.createObjectURL(blob),
      status: response.status
    };
  }
}
