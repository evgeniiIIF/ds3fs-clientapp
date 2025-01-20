import { IconExit } from "@consta/icons/IconExit";
import { IconMoon } from "@consta/icons/IconMoon";
import { IconSettings } from "@consta/icons/IconSettings";
import { IconSun } from "@consta/icons/IconSun";
import { Button } from "@consta/uikit/Button";
import { ContextMenu } from "@consta/uikit/ContextMenu";
import { Switch } from "@consta/uikit/Switch";
import { keyCloakService } from "@core/auth";
import { settingsService, UITheme } from "@share/services";
import React, { useRef, useState, useEffect } from "react";
import "./SettingsMenu.scss";
import { useTranslation } from "react-i18next";
import { useSettings } from "@storage/context/SettingsContext";

export const SettingsMenu: React.FC = () => {
  const { t } = useTranslation();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const { setTheme } = useSettings();
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const currentTheme = settingsService.getTheme();
    setTheme(currentTheme);
    setIsDarkTheme(currentTheme === UITheme.Dark);
  }, [setTheme]);

  const toggleTheme = () => {
    const newTheme = isDarkTheme ? UITheme.Light : UITheme.Dark;
    settingsService.setTheme(newTheme);
    setTheme(newTheme);
    setIsDarkTheme(!isDarkTheme);
  };

  const logout = async () => {
    await keyCloakService.logout();
  };

  const menuItems = [
    {
      label: t("texts.darkTheme"),
      groupId: 1, //
      rightSide: (
        <Switch size="m" checked={isDarkTheme} onChange={toggleTheme} />
      ),
      leftSide: isDarkTheme ? <IconMoon size="s" /> : <IconSun size="s" />,
    },
    {
      label: t("texts.logout"),
      groupId: 2,
      leftSide: <IconExit size="s" />,
      onClick: logout,
    },
  ];

  return (
    <div className="settings-menu">
      {/* Иконка шестеренки */}
      <Button
        onlyIcon
        ref={ref}
        label={t("iconButtons.settings")}
        view="ghost"
        iconRight={IconSettings}
        size="s"
        form="round"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
      />
      {/* Контекстное меню */}
      <ContextMenu
        isOpen={isMenuOpen}
        items={menuItems}
        getItemLabel={(item) => item.label}
        getItemRightSide={(item) => item.rightSide}
        getItemLeftSide={(item) => item.leftSide}
        getItemOnClick={(item) => item.onClick}
        getItemGroupId={(item) => item.groupId}
        direction="downStartLeft"
        anchorRef={ref}
        onClickOutside={() => setIsMenuOpen(false)}
      />
    </div>
  );
};
