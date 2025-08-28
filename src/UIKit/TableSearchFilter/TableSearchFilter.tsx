import { TableFilterContainer, TableFilterContainerProps } from "@consta/uikit/__internal__/src/components/Table/FilterContainer/TableFilterContainer";
import { TextField } from "@consta/uikit/TextField";
import { NotificationFilterValue } from "@storage/slices/notifications/notifications-types";
import { FC, useState } from "react";

export interface TableSearchFilterProps extends Omit<TableFilterContainerProps, "onConfirm"> {
  onConfirm: (value: NotificationFilterValue | undefined) => void,
  filterValue?: NotificationFilterValue,
  placeholder?: string;
}

export const TableSearchFilter: FC<TableSearchFilterProps> = ({
  onConfirm,
  onCancel,
  filterValue,
  placeholder,
}) => {
  const [value, setValue] = useState<string>((filterValue?.value as string) ?? "");

  const confirmHandler = () => {
    onConfirm({ id: 0, name: value, value });
  };

  return (
    <TableFilterContainer onCancel={onCancel} onConfirm={confirmHandler}>
      <TextField
        placeholder={placeholder}
        value={value} onChange={(val) => setValue(val ?? "")}
      />
    </TableFilterContainer>
  );
};