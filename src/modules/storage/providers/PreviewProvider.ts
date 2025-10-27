import { getFileTypeByExtension } from "@share/helpers/fileType.helper";
import { BucketFileInfo } from "@storage/models";

export const GENERIC_BINARY_MIME_TYPE = "application/octet-stream";

export interface PreviewUrlResponse {
  url: string;
  status: number;
}

export abstract class PreviewProvider {
  protected abstract allowedMimeTypes: string[];

  isValid(mimeType: string, extension: string): boolean {
    const actualMimeType = mimeType === GENERIC_BINARY_MIME_TYPE
      ? getFileTypeByExtension(extension)
      : mimeType;

    return this.allowedMimeTypes.includes(actualMimeType);
  }

  abstract getPreviewUrl(fileInfo: BucketFileInfo, version?: string): Promise<PreviewUrlResponse>;
}
