import { IconColoredPDFModelling } from "@consta/icons/IconColoredPDFModelling";
import { IconDocFilled } from "@consta/icons/IconDocFilled";
import { IconPhoto } from "@consta/icons/IconPhoto";
import { IconVolumeUp } from "@consta/icons/IconVolumeUp";
import { iconService } from "@storage/services";
import { FC } from "react";

export interface UIIconProps {
  extension: string;
  group?: string;
}

const formats = {
  audio: ["mp3", "wav", "aac", "flac", "ogg", "wma", "m4a", "aiff", "alac", "amr", "ape", "dsd", "opus", "midi", "mid", "ac3"],
  images: ["jpg", "jpeg", "png", "gif", "bmp", "tiff", "tif", "webp", "svg", "ico", "raw", "heic", "heif", "psd", "ai", "eps"],
};

/* eslint-disable @typescript-eslint/no-require-imports */
export const UIFileIcon: FC<UIIconProps> = ({ extension, group }) => {
  const iconName = group ? iconService.getIconName(extension, group) : undefined;

  const isIconExists = (iconName: string) => {
    try {
      require(`../../assets/icons/${iconName}`);
      return true;
    } catch {
      return false;
    }
  };

  if (!iconName || !isIconExists(iconName)) {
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

  const icon: string = require(`../../assets/icons/${iconName}`);
  return <img width={16} height={16} src={icon} alt="" />;
};