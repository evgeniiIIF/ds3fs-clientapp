import { FC, ReactNode, useCallback, useEffect, useState } from "react";
import { createClassName } from "@share/helpers/styles.helper";
import { Pagination } from "@consta/uikit/Pagination";
import { UILoader } from "@UIKit";
import { getPrincipalPermissions, PermissionObject } from "../../services/dialogs/components/PermissionModal/PermissionModal.constants";
import { ObjectPermissionsModel, TableItemsData } from "../../models/policy.model";
import { STable } from "../../../table/STable/STable";
import { CheckboxTableCell, DateTableCell, FolderInfoTableCell } from "../../../table/components";
import "./PrincipalPermissionsTable.scss";

interface PrincipalPermissionsTableProps {
  data: TableItemsData<ObjectPermissionsModel> | null;
  permissionObject: PermissionObject
  dataLoading: boolean;
  onPageChanged(page: number): void;
}

function getColumn(permissionObject: PermissionObject): ColumnDef[] {
  const permissionsColumns = getPrincipalPermissions(permissionObject);
  const res: ColumnDef[] = permissionsColumns.map(t => {
    return {
      headerName: t.name,
      fieldName: "actions",
      renderCell: (row: ObjectPermissionsModel) => <CheckboxTableCell value={row.actions.some(p => p === t.fieldName)} />
    };
  });

  return res;
}

interface ColumnDef {
  headerName: string;
  fieldName?: keyof ObjectPermissionsModel;
  renderCell?: (row: ObjectPermissionsModel) => ReactNode;
  width?: number;
}

const getColumns = (permissionObject: PermissionObject): ColumnDef[] => (
  [
    {
      headerName: "Наименование",
      fieldName: "objectName",
      renderCell: (row: ObjectPermissionsModel) => <FolderInfoTableCell name={row.objectName} prefix={row.objectPrefix} bucketName={row.bucketName} />
    },
    ...getColumn(permissionObject),
    {
      headerName: "Дата",
      fieldName: "validityPeriod",
      renderCell: (row: ObjectPermissionsModel) => <DateTableCell value={row?.validityPeriod ? new Date(row.validityPeriod) : null} />
    }
  ]
);

const cssRootName = "principal-permissions-table";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const PrincipalPermissionsTable: FC<PrincipalPermissionsTableProps> = ({
  data,
  onPageChanged,
  dataLoading,
  permissionObject
}) => {

  const [currentPage, setCurrentPage] = useState<number>(data?.pageIndex ?? 0);

  const handleChangePage = useCallback((page: number) => {
    setCurrentPage(page);
    onPageChanged(page);
  }, [onPageChanged]);

  useEffect(() => {
    setCurrentPage(data?.pageIndex ?? 0);
  }, [data]);

  return (
    <div className={cn()}>
      <div className={cn("table")}>
        <STable
          columns={getColumns(permissionObject)}
          data={data}
        ></STable>
        <Pagination
          value={currentPage}
          onChange={handleChangePage}
          items={data?.totalPages}
          visibleCount={5}
          arrows={[true, true]}
          outerMostArrows={[true, true]}
          size="s"
          form="round"
        />
        {dataLoading &&
          <div className={cn("loader")}>
            <UILoader></UILoader>
          </div>
        }
      </div>
    </div>
  );
};
