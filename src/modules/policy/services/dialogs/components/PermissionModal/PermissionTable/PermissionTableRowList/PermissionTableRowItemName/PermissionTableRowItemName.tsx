import { FC, useRef, useState } from "react";
import { IconKebab } from "@consta/icons/IconKebab";
import { IconTeam } from "@consta/icons/IconTeam";
import { UIPopover, UIText, UIMenuButton, MenuDivider } from "@UIKit";
import { primaryTextProps } from "@share/textProps";
import { createClassName } from "@share/helpers/styles.helper";
import { IconUser } from "@consta/icons/IconUser";
import { IconLock } from "@consta/icons/IconLock";
import { IconAllDone } from "@consta/icons/IconAllDone";
import { IconTrash } from "@consta/icons/IconTrash";
import { PrincipalType } from "../../../../../../../models/policy.model";
import "./PermissionTableRowItemName.scss";

interface PermissionTableRowItemNameProps {
  isReadonly: boolean;
  text: string;
  itemId: string;
  principalType: PrincipalType;
  allSelected: boolean;
  onDeleteMember: (id: string) => void;
  handleToggleAllAccessRights: () => void;
  getUserInfo: () => void;
  onShowPrincipleFoldersAccessClick: () => void;
}

const cssRootName = "permission-table-row-item-name";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const PermissionTableRowItemName: FC<
  PermissionTableRowItemNameProps
> = ({
  onDeleteMember,
  handleToggleAllAccessRights,
  getUserInfo,
  allSelected,
  itemId,
  isReadonly,
  text,
  principalType,
  onShowPrincipleFoldersAccessClick
}) => {
    const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
    const ref = useRef<HTMLDivElement>(null);
    const IconPrincipal = principalType === PrincipalType.User ? IconUser : IconTeam;

    const handleClickUserInfo = () => {
      setIsMenuOpen(false);
      getUserInfo();
    };

    const handleDeleteMember = () => {
      onDeleteMember(itemId);
    };

    const handleAccessFoldersClick = () => {
      setIsMenuOpen(false);
      onShowPrincipleFoldersAccessClick();
    };

    const handleAccessBucketsClick = () => {
      setIsMenuOpen(false);
    };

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
                <UIMenuButton
                  label={allSelected ? "Снять все" : "Выбрать все"}
                  icon={IconAllDone}
                  onClick={handleToggleAllAccessRights}
                />
                <MenuDivider />
                {principalType === PrincipalType.User && <>
                  <UIMenuButton
                    label="О пользователе"
                    icon={IconUser}
                    onClick={handleClickUserInfo}
                  />
                  <MenuDivider />
                  <UIMenuButton
                    label="Права на папки"
                    icon={IconLock}
                    onClick={handleAccessFoldersClick}
                  />
                  <UIMenuButton
                    label="Права на бакеты"
                    icon={IconLock}
                    onClick={handleAccessBucketsClick}
                  />
                  <MenuDivider />
                  </>}
                <UIMenuButton
                  className="red"
                  label="Удалить"
                  icon={IconTrash}
                  onClick={handleDeleteMember}
                />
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
