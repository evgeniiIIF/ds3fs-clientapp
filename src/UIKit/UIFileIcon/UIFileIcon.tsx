import { IconColoredPDFModelling } from "@consta/icons/IconColoredPDFModelling";
import { IconDocFilled } from "@consta/icons/IconDocFilled";
import { IconPhoto } from "@consta/icons/IconPhoto";
import { IconVolumeUp } from "@consta/icons/IconVolumeUp";
import { iconService } from "@storage/services";
import { FC } from "react";

export interface UIIconProps {
  extension: string;
}

const formats = {
  audio: ["mp3", "wav", "aac", "flac", "ogg", "wma", "m4a", "aiff", "alac", "amr", "ape", "dsd", "opus", "midi", "mid", "ac3"],
  images: ["jpg", "jpeg", "png", "gif", "bmp", "tiff", "tif", "webp", "svg", "ico", "raw", "heic", "heif", "psd", "ai", "eps"],
};

export const UIFileIcon: FC<UIIconProps> = ({ extension }) => {
  /* TODO: Сделать переключатель тем иконок */
  const group = "custom";
  const icon = group ? iconService.getIcon(extension, group) : undefined;

  if (!icon) {
    if (formats.audio.includes(extension)) {
      return <IconVolumeUp size="s" view="brand" />;
    }

    if (formats.images.includes(extension)) {
      return <IconPhoto size="s" view="brand" />;
    }

    if (extension === "pdf") {
      return <IconColoredPDFModelling size="s" view="brand" />;
    }

    return <IconDocFilled size="s" view="brand" />;
  }

  return <img width={16} height={16} src={icon} alt="" />;
};