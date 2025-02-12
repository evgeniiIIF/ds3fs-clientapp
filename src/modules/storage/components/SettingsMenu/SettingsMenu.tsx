import React, { useRef, useState, useEffect } from "react";
import { IconExit } from "@consta/icons/IconExit";
import { IconUser } from "@consta/icons/IconUser";
import { IconMoon } from "@consta/icons/IconMoon";
import { IconSettings } from "@consta/icons/IconSettings";
import { IconSun } from "@consta/icons/IconSun";
import { Button } from "@consta/uikit/Button";
import { ContextMenu } from "@consta/uikit/ContextMenu";
import { Switch } from "@consta/uikit/Switch";
import { keyCloakService } from "@core/auth";
import { settingsService, UITheme } from "@share/services";
import { useTranslation } from "react-i18next";
import { useSettings } from "@storage/context/SettingsContext";
import { useObservable } from "@share/hooks";
import { fileVersionService } from "@storage/services";
import { IconGrouping } from "@consta/icons/IconGrouping";
import { useUserSettings } from "@storage/hooks/useUserSettings";
import "./SettingsMenu.scss";

export const SettingsMenu: React.FC = () => {
  const { t } = useTranslation();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const { setTheme } = useSettings();
  const ref = useRef<HTMLButtonElement>(null);
  const isVersionModalView = useObservable<boolean>(fileVersionService.isModalView);

  const userSettings = useUserSettings();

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
  const toggleVersionModalView = () => {
    fileVersionService.toggleModalView();
  }

  const logout = async () => {
    await keyCloakService.logout();
  };

  const defaultMenuItems = [
    {
      label: t("texts.darkTheme"),
      groupId: 1,
      rightSide: <Switch size="m" checked={isDarkTheme} onChange={toggleTheme} />,
      leftSide: isDarkTheme ? <IconMoon size="s" /> : <IconSun size="s" />
    },
    {
      label: t("texts.modalSwitch"),
      groupId: 1,
      rightSide: <Switch size="m" checked={isVersionModalView} onChange={toggleVersionModalView} />,
      leftSide: <IconGrouping size="s" />
    },
    {
      label: t("texts.logout"),
      groupId: 2,
      leftSide: <IconExit size="s" />,
      onClick: logout
    }
  ];

  const [menuItems, setMenuItems] = useState(defaultMenuItems);

  useEffect(() => {
    if (userSettings?.userName) {
      const userNameMenuItem = {
        label: userSettings.userName,
        groupId: 3,
        rightSide: <div></div>,
        leftSide: <IconUser size="s" />
      }
      setMenuItems([userNameMenuItem, ...menuItems]);
    }
  }, [userSettings]);

  return (
    <div className="settings-menu">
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
