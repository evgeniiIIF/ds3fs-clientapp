import { Text } from "@consta/uikit/Text";
import { PaginationResult } from "@core/api";
import { STableColumnDef } from "../models/modet";
import "./STable.scss";

interface STableProps<T> {
  data: PaginationResult<T> | null;
  columns: STableColumnDef<T>[]
}

export const STable = <T extends object>({ data, columns }: STableProps<T>) => {
  return (
    <table className="s-table">
      <thead>
        <tr>
          {columns.map((column, i) => {
            return (
              <th key={`${String(column.fieldName)}${i}`} style={{ maxWidth: column.width ?? "auto", width: column.width ?? "auto" }}>
                <Text view="primary" size="xs" weight="regular">
                  {column.headerName}
                </Text>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {(data?.items ?? []).map((item: T, i) => {
          return <tr key={`${i}${Date()}`}>
            {columns.map((column, i) => {
              let value: string | number[] = "";
              if (!column.renderCell && column.fieldName) {
                const key: keyof T = column.fieldName;
                value = String(item[key] ?? "");
              }
              return (
                <td
                  style={{ maxWidth: column.width ?? "auto", width: column.width ?? "auto" }}
                  key={`${String(column.fieldName)}${i}`}
                >
                  {value}
                  {column.renderCell ? column.renderCell(item) : value}
                </td>
              );
            })}
          </tr>;
        })}
      </tbody>
    </table>
  );
};
