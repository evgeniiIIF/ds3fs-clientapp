import { ReactNode } from "react";

export interface STableColumnDef<T> {
  headerName: string;
  fieldName?: keyof T;
  renderCell?: (row: T) => ReactNode;
  width?: number;
}