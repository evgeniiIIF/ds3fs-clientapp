import { FC } from "react";
import { IconClose } from "@consta/icons/IconClose";
import { IconTeam } from "@consta/icons/IconTeam";
import "./PermissionTableRowItemName.scss";
import { UIText } from "@UIKit";
import { primaryTextProps } from "@share/textProps";

interface PermissionTableRowItemNameProps {
  isActive: boolean;
  text: string;
}

export const PermissionTableRowItemName: FC<
  PermissionTableRowItemNameProps
> = ({ isActive, text }) => {
  return (
    <div className="permission-table-row-item-name">
      {isActive && (
        <div className="permission-table-row-item-name__button">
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
