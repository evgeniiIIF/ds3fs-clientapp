import { FC, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IconKebab } from "@consta/icons/IconKebab";
import { IconTeam } from "@consta/icons/IconTeam";
import { UIPopover, UIText } from "@UIKit";
import { primaryTextProps } from "@share/textProps";
import { createClassName } from "@share/helpers/styles.helper";
import "./PermissionTableRowItemName.scss";
import { IconUser } from "@consta/icons/IconUser";
import { IconAllDone } from "@consta/icons/IconAllDone";
import { Button } from "@consta/uikit/Button";
import { IconTrash } from "@consta/icons/IconTrash";
import { IconComponent } from "@consta/icons/Icon";
import { PrincipalType } from "../../../../../../../models/policy.model";

interface PermissionTableRowItemNameProps {
  isReadonly: boolean;
  text: string;
  itemId: string;
  principalType: PrincipalType;
  allSelected: boolean;
  onDeleteMember: (id: string) => void;
  toggleSelectAll: () => void;
  getUserInfo: () => void
}

enum MenuItemType {
  Button,
  Divider,
}

interface IMenuItem {
  type: MenuItemType,
  label?: string,
  className?: string;
  icon?: IconComponent,
  onClick?: () => void,
}

const cssRootName = "permission-table-row-item-name";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const PermissionTableRowItemName: FC<
  PermissionTableRowItemNameProps
> = ({ onDeleteMember, toggleSelectAll, getUserInfo, allSelected, itemId, isReadonly, text, principalType }) => {
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const ref = useRef<HTMLDivElement>(null);
  const IconPrincipal = principalType === PrincipalType.User ? IconUser : IconTeam;

  const handleClickUserInfo = useCallback(() => {
    setIsMenuOpen(false);
    getUserInfo();
  }, [getUserInfo]);

  const handleDeleteMember = useCallback(() => {
    onDeleteMember(itemId);
  }, [onDeleteMember, itemId]);

  const defaultMenuItems = useMemo<IMenuItem[]>(() => [
    {
      label: allSelected ? "Снять все" : "Выбрать все",
      type: MenuItemType.Button,
      icon: IconAllDone,
      onClick: toggleSelectAll
    },
    {
      type: MenuItemType.Divider,
      icon: IconTrash,
      onClick: handleClickUserInfo
    },
    {
      label: "Удалить",
      className: "delete",
      type: MenuItemType.Button,
      icon: IconTrash,
      onClick: handleDeleteMember
    }
  ], [allSelected, toggleSelectAll, handleClickUserInfo, handleDeleteMember]);

  const userMenuItems = useMemo<IMenuItem[]>(() => [
    {
      label: "Пользователь",
      type: MenuItemType.Button,
      icon: IconUser,
      onClick: handleClickUserInfo
    },
  ], [handleClickUserInfo]);

  const [menuItems, setMenuItems] = useState<IMenuItem[]>(defaultMenuItems);

  useEffect(() => {
    if (principalType === PrincipalType.User) {
      setMenuItems([
        ...userMenuItems,
        ...defaultMenuItems
      ]);
    } else {
      setMenuItems(defaultMenuItems);
    }
  }, [principalType, userMenuItems, defaultMenuItems]);

  return (
    <div className={cn()}>
      {!isReadonly && (
        <>
          <div className={cn("button")} ref={ref} onClick={() => setIsMenuOpen(!isMenuOpen)}>
            <IconKebab size="s" view="primary" />
          </div>
          {isMenuOpen && (
            <UIPopover
              direction="downStartLeft" 
              style={{ zIndex: 10000 }}
              offset="3xs"
              arrowOffset={0}
              onClickOutside={() => setIsMenuOpen(false)}
              isInteractive={true}
              anchorRef={ref}
              equalAnchorWidth={true}
              className={cn("menu")}
            >
              {menuItems.map((item, i) => {
                switch (item.type) {
                  case MenuItemType.Button:
                    return (
                      <Button
                        key={i}
                        className={`${cn("menu-item")} ${item.className ?? ""}`}
                        label={item.label}
                        view="clear"
                        size="s"
                        iconSize="s"
                        iconLeft={item.icon}
                        onClick={item.onClick}
                      />
                    );
                  case MenuItemType.Divider:
                    return (
                      <div key={i} className={cn("menu-divider")} />
                    );
                  default: return null;
                }
              })}
            </UIPopover>
          )}
        </>
      )}
      <div className={cn("icon")}>
        <IconPrincipal size="s" view={isReadonly ? "disabled" : "ghost"} />
      </div>
      <div className={cn("text")}>
        <UIText {...primaryTextProps}>{text}</UIText>
      </div>
    </div>
  );
};
