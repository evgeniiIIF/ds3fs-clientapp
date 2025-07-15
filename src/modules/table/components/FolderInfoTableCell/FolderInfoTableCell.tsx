import { FC } from "react";

interface FolderInfoTableCellProps {
  name: string;
  prefix: string;
}

export const FolderInfoTableCell: FC<FolderInfoTableCellProps> = ({
  name,
  prefix
}) => {

  return (
    <div style={{ padding: "5px" }}>
      <div>{name}</div>
      <div style={{ color: "gray" }}>{prefix}</div>
    </div>
  );
};