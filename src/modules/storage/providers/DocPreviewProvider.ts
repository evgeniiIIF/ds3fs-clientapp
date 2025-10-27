import { BucketFileInfo } from "@storage/models";
import { storageService } from "@storage/services";
import { PreviewProvider, PreviewUrlResponse } from "./PreviewProvider";

export class DocPreviewProvider extends PreviewProvider {
  protected allowedMimeTypes = ["application/pdf", "text/plain"];

  async getPreviewUrl(fileInfo: BucketFileInfo, fileVersionId?: string): Promise<PreviewUrlResponse> {
    const response = await storageService.getFileContent(
      fileInfo.bucket,
      fileInfo.prefix,
      fileVersionId ?? fileInfo.fileVersionId
    );

    const blob = await response.blob();

    return {
      url: URL.createObjectURL(blob),
      status: response.status
    };
  }
}