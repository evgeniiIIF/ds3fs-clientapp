import React, { FC, useRef, useState, useEffect } from "react";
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
import { IconGrouping } from "@consta/icons/IconGrouping";
import { useUserSettings } from "@storage/hooks/useUserSettings";
import { objectsExplorerService } from "@storage/services";
import "./SettingsMenu.scss";

enum MenuItemType {
  User,
  Theme,
  VersionView,
  Logout
}

interface ISwitch {
  value: boolean,
  onChange: (value: boolean | undefined) => void,
}

interface IMenuItem {
  label: string,
  type: MenuItemType,
  disabled: boolean,
  groupId: number,
  switch?: ISwitch,
  onClick?: () => void,
}

export const SettingsMenu: FC = () => {
  const { t } = useTranslation();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { setTheme } = useSettings();
  const ref = useRef<HTMLButtonElement>(null);
  const showFileVersionModal = useObservable<boolean>(objectsExplorerService.showFileVersionModal);
  const userSettings = useUserSettings();

  const toggleVersionModalView = () => {
    objectsExplorerService.toggleShowFileVersionModal();
  };

  const logout = async () => {
    await keyCloakService.logout();
  };

  const toggleTheme = (value: boolean | undefined) => {
    const newTheme = value ? UITheme.Light : UITheme.Dark;
    settingsService.setTheme(newTheme);
    setTheme(newTheme);
  };

  const onChange = (switchItem: IMenuItem) => {
    const newItems = menuItems.map((item, index) => {
      if (switchItem.label === item.label && switchItem.switch) {
        const { value, onChange } = switchItem.switch;
        onChange(value);
        const leftSide = !value ? <IconMoon size="s" /> : <IconSun size="s" />;
        return { 
          ...menuItems[index],
          leftSide: leftSide,
          disabled: true,
          switch: { value: !value, onChange: onChange },
        };
      }
      return item;
    });

    setMenuItems(newItems);
  };

  const defaultMenuItems: IMenuItem[] = [
    {
      label: t("texts.darkTheme"),
      type: MenuItemType.Theme,
      groupId: 1,
      disabled: true,
      switch: {
        value: settingsService.getTheme() === UITheme.Dark,
        onChange: toggleTheme,
      },
    },
    {
      label: t("texts.modalSwitch"),
      type: MenuItemType.VersionView,
      groupId: 1,
      disabled: true,
      switch: {
        value: showFileVersionModal,
        onChange: toggleVersionModalView,
      },
    },
    {
      label: t("texts.logout"),
      type: MenuItemType.Logout,
      groupId: 2,
      disabled: false,
      onClick: logout,
    }
  ];

  const [menuItems, setMenuItems] = useState<IMenuItem[]>(defaultMenuItems);

  function renderRightSide(
    item: IMenuItem,
    onChange: (item: IMenuItem) => void,
  ): React.ReactNode {
    if (item.switch) {
      return (
        <Switch
          size="m"
          checked={item.switch.value}
          onChange={() => onChange(item)}
          key="Switch"
        />
      );
    }      
  };

  function renderLeftSide(item: IMenuItem): React.ReactNode {
    switch (item.type) {
      case MenuItemType.Theme:
        return item.switch?.value ? <IconMoon size="s" /> : <IconSun size="s" />; 
      case MenuItemType.VersionView:
        return <IconGrouping size="s" />;
      case MenuItemType.Logout:
        return <IconExit size="s" />;
      case MenuItemType.User:
        return <IconUser size="s" />;
    }
  };

  useEffect(() => {
    if (userSettings?.userName) {
      const userNameMenuItem = {
        label: userSettings.userName,
        type: MenuItemType.User,
        disabled: true,
        groupId: 3,
      };
      setMenuItems((prevState) => [
        userNameMenuItem,
        ...prevState.filter(item => item.type !== MenuItemType.User)
      ]);
    }
  }, [userSettings, setMenuItems]);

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
        className={"settings-menu__panel"}
        data-testid={"header-settings-btn"}
        isOpen={isMenuOpen}
        items={menuItems}
        getItemLabel={(item) => item.label}
        getItemRightSide={(item) => renderRightSide(item, onChange)}
        getItemLeftSide={(item) => renderLeftSide(item)}
        getItemOnClick={(item) => item.onClick}
        getItemGroupId={(item) => item.groupId}
        direction="downStartLeft"
        anchorRef={ref}
        onClickOutside={() => setIsMenuOpen(false)}
      />
    </div>
  );
};
