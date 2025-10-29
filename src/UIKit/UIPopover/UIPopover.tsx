import { UIDarkSelector } from "@assets/themes/presets/presetUIDark";
import { UIDefaultSelector } from "@assets/themes/presets/presetUIDefault";
import { Popover, PopoverProps } from "@consta/uikit/Popover";
import { settingsService, UITheme } from "@share/services";
import { FC } from "react";
import "./UIPopover.scss";

export const UIPopover: FC<PopoverProps> = ({ className, ...props }) => {
  const theme = settingsService.getTheme() === UITheme.Dark ? UIDarkSelector : UIDefaultSelector;

  return (
    <Popover
      {...props}
      className={`${className} ${theme}`}
    />
  );
};