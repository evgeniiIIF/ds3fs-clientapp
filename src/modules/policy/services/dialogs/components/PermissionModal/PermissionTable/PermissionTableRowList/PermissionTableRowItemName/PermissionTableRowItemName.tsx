import { FC, useRef, useState } from "react";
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
import { PrincipalType } from "../../../../../../../models/policy.model";

interface PermissionTableRowItemNameProps {
  isReadonly: boolean;
  text: string;
  itemId: string;
  principalType: PrincipalType;
  allSelected: boolean;
  onDeleteMember: (id: string) => void;
  handleToggleAllAccessRights: () => void;
  getUserInfo: () => void
}

const cssRootName = "permission-table-row-item-name";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const PermissionTableRowItemName: FC<
  PermissionTableRowItemNameProps
> = ({ onDeleteMember, handleToggleAllAccessRights, getUserInfo, allSelected, itemId, isReadonly, text, principalType }) => {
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
              <Button
                className={`${cn("menu-item")}`}
                label={allSelected ? "Снять все" : "Выбрать все"}
                view="clear"
                size="s"
                iconSize="s"
                iconLeft={IconAllDone}
                onClick={handleToggleAllAccessRights}
              />
              {principalType === PrincipalType.User && <Button
                className={`${cn("menu-item")}`}
                label={"Пользователь"}
                view="clear"
                size="s"
                iconSize="s"
                iconLeft={IconUser}
                onClick={handleClickUserInfo}
              />}
              <div className={cn("menu-divider")} />
              <Button
                className={`${cn("menu-item")} delete`}
                label={"Удалить"}
                view="clear"
                size="s"
                iconSize="s"
                iconLeft={IconTrash}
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
