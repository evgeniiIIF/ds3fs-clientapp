import { BucketFileInfo } from "@storage/models";

export interface PreviewProvider {
  isValid(mimeType: string): boolean;
  getPreviewUrl(fileInfo: BucketFileInfo, version?: string): Promise<string>;
}
