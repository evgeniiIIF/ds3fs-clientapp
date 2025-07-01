import { FC } from "react";
import { IconClose } from "@consta/icons/IconClose";
import { IconTeam } from "@consta/icons/IconTeam";
import { UIText } from "@UIKit";
import { primaryTextProps } from "@share/textProps";
import { createClassName } from "@share/helpers/styles.helper";
import "./PermissionTableRowItemName.scss";

interface PermissionTableRowItemNameProps {
  isReadonly: boolean;
  text: string;
  itemId: string;
  onDeleteMember: (id: string) => void;
}

const cssRootName = "permission-table-row-item-name";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const PermissionTableRowItemName: FC<
  PermissionTableRowItemNameProps
> = ({ onDeleteMember, itemId, isReadonly, text }) => {
  return (
    <div className={cn()}>
      {!isReadonly && (
        <div className={cn("button")} onClick={() => onDeleteMember(itemId)}>
          <IconClose size="s" view="secondary" />
        </div>
      )}
      <div className={cn("icon")}>
        <IconTeam size="s" view={isReadonly ? "disabled" : "ghost"} />
      </div>
      <div className={cn("text")}>
        <UIText {...primaryTextProps}>{text}</UIText>
      </div>
    </div>
  );
};
