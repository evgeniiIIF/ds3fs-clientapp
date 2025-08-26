import { TableFilterContainer, TableFilterContainerProps } from "@consta/uikit/__internal__/src/components/Table/FilterContainer/TableFilterContainer";
import { TextField } from "@consta/uikit/TextField";
import { FC, useState } from "react";

export interface FilterValue {
  id: string | number;
  name: string;
  value: string;
}

interface TableSerchFilterProps extends Omit<TableFilterContainerProps, "onConfirm"> {
  onConfirm: (value: FilterValue | undefined) => void,
  filterValue: FilterValue,
}

export const TableSearchFilter: FC<TableSerchFilterProps> = ({ onConfirm, onCancel, filterValue }) => {
  const [value, setValue] = useState<string>(filterValue?.value ?? "");

  const confirmHandler = () => {
    onConfirm({ id: 0, name: value, value });
  };

  return (
    <TableFilterContainer onCancel={onCancel} onConfirm={confirmHandler}>
      <TextField placeholder="Сообщение" value={value} onChange={(val) => setValue(val ?? "")} />
    </TableFilterContainer>
  );
};