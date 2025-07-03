import { FC } from "react";
import { IconClose } from "@consta/icons/IconClose";
import { IconTeam } from "@consta/icons/IconTeam";
import { UIText } from "@UIKit";
import { primaryTextProps } from "@share/textProps";
import { createClassName } from "@share/helpers/styles.helper";
import "./PermissionTableRowItemName.scss";
import { IconUser } from "@consta/icons/IconUser";
import { PrincipalType } from "../../../../../../../models/policy.model";

interface PermissionTableRowItemNameProps {
  isReadonly: boolean;
  text: string;
  itemId: string;
  principalType: PrincipalType,
  onDeleteMember: (id: string) => void;
}

const cssRootName = "permission-table-row-item-name";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const PermissionTableRowItemName: FC<
  PermissionTableRowItemNameProps
> = ({ onDeleteMember, itemId, isReadonly, text, principalType }) => {
  const IconPrincipal = principalType === PrincipalType.User ? IconUser : IconTeam;
  return (
    <div className={cn()}>
      {!isReadonly && (
        <div className={cn("button")} onClick={() => onDeleteMember(itemId)}>
          <IconClose size="s" view="primary" />
        </div>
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
