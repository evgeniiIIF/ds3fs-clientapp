import { Checkbox } from "@consta/uikit/Checkbox";
import { FC } from "react";

interface CheckboxTableCellProps {
  value: boolean;
  readonly?: boolean;
}

export const CheckboxTableCell: FC<CheckboxTableCellProps> = ({
  value,
  readonly = true
}) => {

  return (
    <div style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", position: "relative" }}>
      <Checkbox size="s" view="ghost" checked={value} readOnly={readonly} style={{ opacity: readonly ? "0.9" : "1" }}></Checkbox>
      {readonly && <div style={{ width: "100%", height: "100%", position: "absolute" }}></div>}
    </div>
  );
};