import React, { FC, useEffect, useState } from "react";
import { presetUIDark } from "@assets/themes/presets/presetUIDark";
import { presetUIDefault } from "@assets/themes/presets/presetUIDefault";
import { Theme, ThemePreset } from "@consta/uikit/Theme";
import { settingsService, UITheme } from "@share/services";
import { useSettings } from "@storage/context/SettingsContext";
import "./ThemeProvider.scss";
export interface IThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: FC<IThemeProviderProps> = ({ children }) => {
  const { theme, setTheme } = useSettings();
  const [themePreset, setThemePreset] = useState<ThemePreset>(presetUIDefault);

  useEffect(() => {
    settingsService.initTheme();
    setTheme(settingsService.getTheme());
  }, [setTheme]);

  useEffect(() => {
    const newThemePreset =
      theme === UITheme.Dark ? presetUIDark : presetUIDefault;
    setThemePreset(newThemePreset);
  }, [theme]);

  return (
    <Theme preset={themePreset} className="theme-provider">
      {children}
    </Theme>
  );
};

export default ThemeProvider;
