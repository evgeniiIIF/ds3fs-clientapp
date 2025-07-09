import { getFileTypeByExtension } from "@share/helpers/fileType.helper";
import { BucketFileInfo } from "@storage/models";

export abstract class PreviewProvider {
  protected abstract allowedMimeTypes: string[];

  isValid(mimeType: string, extension: string): boolean {
    const actualMimeType = mimeType === "application/octet-stream"
      ? getFileTypeByExtension(extension)
      : mimeType;

    return this.allowedMimeTypes.includes(actualMimeType);
  }

  abstract getPreviewUrl(fileInfo: BucketFileInfo, version?: string): Promise<string>;
}
