import { UIDarkSelector } from "@assets/themes/presets/presetUIDark";
import { UIDefaultSelector } from "@assets/themes/presets/presetUIDefault";
import { Tooltip, TooltipProps } from "@consta/uikit/Tooltip";
import { settingsService, UITheme } from "@share/services";
import { FC } from "react";
import "./UITooltip.scss";

export const UITooltip: FC<TooltipProps> = ({ children, className, ...props }) => {
  const theme = settingsService.getTheme() === UITheme.Dark ? UIDarkSelector : UIDefaultSelector;

  return (
    <Tooltip
      className={`${className} ${theme}`}
      {...props}
    >
      {children}
    </Tooltip>
  );
};