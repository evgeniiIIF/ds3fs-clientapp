import { storageService } from "@storage/services";
import { BucketFileInfo } from "@storage/models";
import { PreviewProvider } from "./PreviewProvider";

export class SamplePreviewProvider implements PreviewProvider {
  isValid(mimeType: string): boolean {
    // Например, этот провайдер поддерживает PDF-файлы
    return mimeType === "application/pdf";
  }

  async getPreviewUrl(fileInfo: BucketFileInfo, version?: string): Promise<string> {
    const response = await storageService.downloadFile(
      fileInfo.bucket,
      fileInfo.fullName,
      version
    );
    const blob = await response.blob();
    if (!blob) {
      throw new Error("Failed to create blob from response.");
    }
    return URL.createObjectURL(blob);
  }
}
