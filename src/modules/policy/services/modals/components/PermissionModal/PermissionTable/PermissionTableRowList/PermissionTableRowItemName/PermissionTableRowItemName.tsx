import { FC, useRef, useState } from "react";
import { IconKebab } from "@consta/icons/IconKebab";
import { IconTeam } from "@consta/icons/IconTeam";
import { UIPopover, UIText, UIMenuButton, MenuDivider } from "@UIKit";
import { primaryTextProps } from "@share/textProps";
import { createClassName } from "@share/helpers/styles.helper";
import { ConfirmDialogOptions, GlobalModalService } from "@share/services";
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
      setIsMenuOpen(false);
      const options: ConfirmDialogOptions = {
        title: "Удалить права пользователя",
        subTitle: "Вы действительно хотите удалить пользователя из папки?",
        confirmText: "Удалить",
        confirmColor: "red",
        onConfirm: () => onDeleteMember(itemId),
        confirmIcon: IconTrash
      };
      GlobalModalService.showConfirmDialog(options);
    };

    const handleAccessFoldersClick = () => {
      setIsMenuOpen(false);
      onShowPrincipleFoldersAccessClick();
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
                {principalType === PrincipalType.User &&
                  <>
                    <UIMenuButton
                      label="О пользователе"
                      icon={IconUser}
                      onClick={handleClickUserInfo}
                    />
                    <UIMenuButton
                      label="Просмотр прав"
                      icon={IconLock}
                      onClick={handleAccessFoldersClick}
                    />
                  </>}
                <MenuDivider />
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
