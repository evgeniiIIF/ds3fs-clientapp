import { UIText } from "@UIKit";
import { FC } from "react";
import "./FolderInfoTableCell.scss";
import { IconFolderOpen } from "@consta/icons/IconFolderOpen";

interface FolderInfoTableCellProps {
  name: string;
  prefix: string;
  bucketName: string;
}

export const FolderInfoTableCell: FC<FolderInfoTableCellProps> = ({
  name,
  prefix,
  bucketName
}) => {

  return (
    <div className="folder-info-table-cell">
      <IconFolderOpen view="ghost" size="s" />
      <UIText className="folder-info-table-cell__name">{name} <UIText view="primary" size="xs" className="folder-info-table-cell__bucket">{bucketName}</UIText></UIText>
      <UIText view="primary">{prefix}</UIText>
    </div>
  );
};