import { IconMoon } from "@consta/icons/IconMoon";
import { IconSun } from "@consta/icons/IconSun";
import { ThemeToggler } from "@consta/uikit/ThemeToggler";
import { useSettings } from "@modules/context";
import { settingsService, UITheme } from "@share/services";
import { useEffect } from "react";

const items: UITheme[] = [UITheme.Light, UITheme.Dark];

export const UIThemeToggler = () => {
  const { theme, setTheme } = useSettings();

  const changeUITheme = (theme: UITheme) => {
    settingsService.setTheme(theme);
    setTheme(theme);
  };

  const getItemIcon = (item: UITheme) => {
    if (item === UITheme.Dark) {
      return IconSun;
    }
    return IconMoon;
  };

  useEffect(() => {
    const theme = settingsService.getTheme();
    setTheme(theme);
  }, [setTheme]);

  return (
    <ThemeToggler
      items={items}
      value={theme}
      getItemKey={(item: UITheme) => item}
      getItemLabel={(item: UITheme) => item}
      getItemIcon={getItemIcon}
      onChange={changeUITheme}
    />
  );
};
