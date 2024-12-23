import { PreviewProvider } from "./PreviewProvider";
import { ImagePreviewProvider } from "./ImagePreviewProvider";

export class PreviewProviderFactory {
  static getProvider(mimeType: string): PreviewProvider | null {
    const providers: PreviewProvider[] = [
      new ImagePreviewProvider(),
      // тут можем добавить другие провайдеры
      // TODO сделать для Word && Excel
    ];

    return providers.find((provider) => provider.isValid(mimeType)) || null;
  }
}
