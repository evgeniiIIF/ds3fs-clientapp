import { TableFilterContainer } from "@consta/uikit/Table";
import { TextField } from "@consta/uikit/TextField";
import { NotificationFilterValue } from "@storage/services/notification.service";
import { FC, useState } from "react";

export interface TableSearchFilterProps {
  onConfirm: (value: NotificationFilterValue | undefined) => void,
  filterValue?: NotificationFilterValue,
  placeholder?: string;
  onCancel: () => void;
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