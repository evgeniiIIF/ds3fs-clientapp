import { PreviewProvider } from "./PreviewProvider";
import {
  canPreviewFile,
  FilePreviewType,
  getEffectiveMimeType,
  getPreviewProvider,
  getPreviewType
} from "./FilePreviewRegistry";

export { FilePreviewType } from "./FilePreviewRegistry";

export class PreviewProviderFactory {
  static getProvider(mimeType: string, extension: string): PreviewProvider | null {
    return getPreviewProvider(mimeType, extension);
  }

  static canPreview(mimeType: string, extension: string): boolean {
    return canPreviewFile(mimeType, extension);
  }

  static getPreviewType(mimeType: string, extension: string): FilePreviewType | undefined {
    return getPreviewType(mimeType, extension);
  }

  static getEffectiveMimeType(mimeType: string, extension: string): string {
    return getEffectiveMimeType(mimeType, extension);
  }
}
