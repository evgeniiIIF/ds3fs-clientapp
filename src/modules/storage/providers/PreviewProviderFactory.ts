import { PreviewProvider } from "./PreviewProvider";
import { ImagePreviewProvider } from "./ImagePreviewProvider";
import { VideoPreviewProvider } from "./VideoPreviewProvider";
import { DocPreviewProvider } from "./DocPreviewProvider";

export class PreviewProviderFactory {
  static getProvider(mimeType: string, extension: string): PreviewProvider | null {
    const providers: PreviewProvider[] = [
      new ImagePreviewProvider(),
      new VideoPreviewProvider(),
      new DocPreviewProvider()
      // тут можем добавить другие провайдеры
      // TODO сделать для Word && Excel
    ];

    return providers.find((provider) => provider.isValid(mimeType, extension)) || null;
  }
}
