import { getFileTypeByExtension } from "@share/helpers/fileType.helper";
import { DocPreviewProvider } from "./DocPreviewProvider";
import { GENERIC_BINARY_MIME_TYPE, PreviewProvider } from "./PreviewProvider";
import { ImagePreviewProvider } from "./ImagePreviewProvider";
import { VideoPreviewProvider } from "./VideoPreviewProvider";

export enum FilePreviewType {
  Image = "image",
  Pdf = "pdf",
  Text = "text",
  Video = "video"
}

interface FilePreviewDefinition {
  type: FilePreviewType;
  mimeTypes: string[];
  provider: PreviewProvider;
}

const imagePreviewProvider = new ImagePreviewProvider();
const docPreviewProvider = new DocPreviewProvider();
const videoPreviewProvider = new VideoPreviewProvider();

const filePreviewDefinitions: FilePreviewDefinition[] = [
  {
    type: FilePreviewType.Image,
    mimeTypes: ["image/jpeg", "image/png", "image/gif", "image/webp"],
    provider: imagePreviewProvider
  },
  {
    type: FilePreviewType.Pdf,
    mimeTypes: ["application/pdf"],
    provider: docPreviewProvider
  },
  {
    type: FilePreviewType.Text,
    mimeTypes: ["text/plain"],
    provider: docPreviewProvider
  },
  {
    type: FilePreviewType.Video,
    mimeTypes: ["video/mp4"],
    provider: videoPreviewProvider
  }
];

export interface FilePreviewMatch extends FilePreviewDefinition {
  effectiveMimeType: string;
}

const resolveMimeType = (mimeType: string, extension: string): string => {
  if (!mimeType || mimeType === GENERIC_BINARY_MIME_TYPE) {
    return getFileTypeByExtension(extension);
  }

  return mimeType;
};

export const matchFilePreview = (mimeType: string, extension: string): FilePreviewMatch | undefined => {
  const effectiveMimeType = resolveMimeType(mimeType, extension);

  const definition = filePreviewDefinitions.find((item) => item.mimeTypes.includes(effectiveMimeType));

  if (!definition) {
    return undefined;
  }

  return {
    ...definition,
    effectiveMimeType
  };
};

export const canPreviewFile = (mimeType: string, extension: string): boolean => {
  return Boolean(matchFilePreview(mimeType, extension));
};

export const getPreviewType = (mimeType: string, extension: string): FilePreviewType | undefined => {
  return matchFilePreview(mimeType, extension)?.type;
};

export const getPreviewProvider = (mimeType: string, extension: string): PreviewProvider | null => {
  return matchFilePreview(mimeType, extension)?.provider ?? null;
};

export const getEffectiveMimeType = (mimeType: string, extension: string): string => {
  return matchFilePreview(mimeType, extension)?.effectiveMimeType ?? resolveMimeType(mimeType, extension);
};
