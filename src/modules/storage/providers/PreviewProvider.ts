import { BucketFileInfo } from "@modules/models";

export interface PreviewProvider {
  isValid(mimeType: string): boolean;
  getPreviewUrl(fileInfo: BucketFileInfo): Promise<string>;
}
