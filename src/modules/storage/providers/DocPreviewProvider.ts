import { BucketFileInfo } from "@storage/models";
import { storageService } from "@storage/services";
import { PreviewProvider } from "./PreviewProvider";


export class DocPreviewProvider implements PreviewProvider {
  isValid(mimeType: string): boolean {
    return ["application/pdf", "text/plain"].includes(
      mimeType
    );
  }

  async getPreviewUrl(fileInfo: BucketFileInfo,  version?: string): Promise<string> {
    const response = await storageService.downloadFile(
      fileInfo.bucket,
      fileInfo.fullName,
      version
    )
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }
}