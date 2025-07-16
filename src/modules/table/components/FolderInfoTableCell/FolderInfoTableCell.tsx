import { UIText } from "@UIKit";
import { FC } from "react";
import "./FolderInfoTableCell.scss";
import { IconFolderOpen } from "@consta/icons/IconFolderOpen";

interface FolderInfoTableCellProps {
  name: string;
  prefix: string;
}

export const FolderInfoTableCell: FC<FolderInfoTableCellProps> = ({
  name,
  prefix
}) => {

  return (
    <div className="folder-info-table-cell">
      <IconFolderOpen view="ghost" size="s" />
      <UIText>{name}</UIText>
      <UIText view="primary">{prefix}</UIText>
    </div>
  );
};