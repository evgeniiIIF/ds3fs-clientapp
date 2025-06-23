import { useMemo, useState } from "react";
import "./UITable.scss";

import {
  ColumnDef,
  ColumnSizingState,
  flexRender,
  getCoreRowModel,
  RowData,
  TableOptions,
  useReactTable,
} from "@tanstack/react-table";

export interface UITableProps<TData extends RowData> {
  rows: TData[];
  columns: ColumnDef<TData>[];
  isResizable?: boolean;
}

export const UITable = <TData extends RowData>({
  rows,
  columns,
  isResizable,
}: UITableProps<TData>) => {
  const data = useMemo(() => rows, [rows]);
  const memoizedColumns = useMemo(() => columns, [columns]);
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({});

  const tableOptions: TableOptions<TData> = {
    data,
    columns: memoizedColumns,
    getCoreRowModel: getCoreRowModel(),
  };

  if (isResizable) {
    tableOptions.columnResizeDirection = "ltr";
    tableOptions.columnResizeMode = "onChange";
    tableOptions.onColumnSizingChange = setColumnSizing;
    tableOptions.state = {
      columnSizing,
    };
  }

  const table = useReactTable(tableOptions);

  return (
    <div className="ui-table">
      <table>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  style={{
                    width:
                      header.getSize() > 0 ? `${header.getSize()}px` : "auto",
                  }}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                  {isResizable && header.column.getCanResize() && (
                    <div
                      onMouseDown={header.getResizeHandler()}
                      onTouchStart={header.getResizeHandler()}
                      className="resizer"
                      // style={{
                      //   background: header.column.getIsResizing()
                      //     ? "green"
                      //     : "",
                      // }}
                    />
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
