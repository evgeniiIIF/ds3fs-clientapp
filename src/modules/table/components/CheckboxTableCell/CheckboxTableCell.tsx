import { Checkbox } from "@consta/uikit/Checkbox";
import { FC } from "react";
import "./CheckboxTableCell.scss";

interface CheckboxTableCellProps {
  value: boolean;
  readonly?: boolean;
}

export const CheckboxTableCell: FC<CheckboxTableCellProps> = ({
  value,
  readonly = true
}) => {

  return (
    <div className="checkbox-table-cell">
      <Checkbox size="s" view="ghost" checked={value} readOnly={readonly} style={{ opacity: readonly ? "0.9" : "1" }}></Checkbox>
      {readonly && <div className="checkbox-table-cell__readonly"></div>}
    </div>
  );
};