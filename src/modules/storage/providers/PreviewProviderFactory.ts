import { PreviewProvider } from "./PreviewProvider";
import {
  FilePreviewType,
  matchFilePreview,
  resolveMimeType
} from "./FilePreviewRegistry";

export { FilePreviewType } from "./FilePreviewRegistry";

export class PreviewProviderFactory {
  static getProvider(mimeType: string, extension: string): PreviewProvider | null {
    return matchFilePreview(mimeType, extension)?.provider ?? null;
  }

  static canPreview(mimeType: string, extension: string): boolean {
    return Boolean(matchFilePreview(mimeType, extension));
  }

  static getPreviewType(mimeType: string, extension: string): FilePreviewType | undefined {
    return matchFilePreview(mimeType, extension)?.type;
  }

  static getEffectiveMimeType(mimeType: string, extension: string): string {
    return matchFilePreview(mimeType, extension)?.effectiveMimeType ?? resolveMimeType(mimeType, extension);
  }
}
