import { FC } from "react";
import { IconClose } from "@consta/icons/IconClose";
import { IconTeam } from "@consta/icons/IconTeam";
import "./PermissionTableRowItemName.scss";
import { UIText } from "@UIKit";
import { primaryTextProps } from "@share/textProps";

interface PermissionTableRowItemNameProps {
  isActive: boolean;
  text: string;
  itemId: string;
  onDeleteMember: (id: string) => void;
}

export const PermissionTableRowItemName: FC<
  PermissionTableRowItemNameProps
> = ({ onDeleteMember, itemId, isActive, text }) => {
  return (
    <div className="permission-table-row-item-name">
      {isActive && (
        <div className="permission-table-row-item-name__button" onClick={() => onDeleteMember(itemId)}>
          <IconClose size="s" view="secondary" />
        </div>
      )}
      <div className="permission-table-row-item-name__icon">
        <IconTeam size="s" view="ghost" />
      </div>
      <div className="permission-table-row-item-name__text">
        <UIText {...primaryTextProps}>{text}</UIText>
      </div>
    </div>
  );
};
