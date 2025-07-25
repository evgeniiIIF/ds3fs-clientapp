import { Popover, PopoverProps } from "@consta/uikit/Popover";
import { useThemeVars } from "@consta/uikit/useThemeVars";
import { settingsService, UITheme } from "@share/services";
import { CSSProperties, FC, useMemo } from "react";

export const UIPopover: FC<PopoverProps> = ({ ...props }) => {
  const themeVars = useThemeVars();
  const themeMode = settingsService.getTheme();

  const colors = useMemo(() => {
    switch (themeMode) {
      case UITheme.Dark:
        return themeVars.color.invert as CSSProperties;
    
      default:
        return themeVars.color.primary as CSSProperties;
    }
  }, [themeMode, themeVars.color.invert, themeVars.color.primary]);

  return (
    <Popover
      {...props}
      style={colors}
    />
  );
};