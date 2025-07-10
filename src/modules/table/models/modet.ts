import { ReactNode } from "react";

export interface STableColumnDef<T> {
  headerName: string;
  fieldName?: keyof T;
  renderCell?: (row: T) => ReactNode;
  width?: number;
}

export interface PagedData<T> {
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;  
  hasPreviousPage: true;
  hasNextPage: false;
  items: T[];
}