import { FC, ReactNode, useCallback, useEffect, useState } from "react";
import { createClassName } from "@share/helpers/styles.helper";
import { PolicyActions } from "@share/policy/model";
import { Pagination } from "@consta/uikit/Pagination";
import { UILoader } from "@UIKit";
import { ObjectPermissonsModel, TableItemsData } from "../../models/policy.model";
import { STable } from "../../../table/STable/STable";
import { CheckboxTableCell, DateTableCell, FolderInfoTableCell } from "../../../table/components";
import "./PrincipalPermissionsTable.scss";

interface PrincipalPermissionsTableProps {
  data: TableItemsData<ObjectPermissonsModel> | null;
  dataLoading: boolean;
  onPageChanged(page: number): void;
}

const permissionColumns = [
  { header: "Загрузка", fieldName: PolicyActions.AddFilesOrFolders },
  { header: "Скачивание", fieldName: PolicyActions.Download },
  { header: "Просмотр", fieldName: PolicyActions.GetListObject },
  { header: "Редактирование", fieldName: PolicyActions.EditFolder },
  { header: "Удаление", fieldName: PolicyActions.DeleteFolder },
  { header: "Просмотр версий", fieldName: PolicyActions.GetFileVersions },
  { header: "Назначение прав", fieldName: PolicyActions.SetPermissions }
];

function getColumn(): ColumnDef[] {
  const res: ColumnDef[] = permissionColumns.map(t => {
    return {
      headerName: t.header,
      fieldName: "actions",
      renderCell: (row: ObjectPermissonsModel) => {
        return <CheckboxTableCell value={row.actions.some(p => p === t.fieldName)} />;
      }
    };
  });

  return res;
}

interface ColumnDef {
  headerName: string;
  fieldName?: keyof ObjectPermissonsModel;
  renderCell?: (row: ObjectPermissonsModel) => ReactNode;
  width?: number;
}

const columns: ColumnDef[] = [
  {
    headerName: "Наименование",
    fieldName: "objectName",
    renderCell: (row: ObjectPermissonsModel) => <FolderInfoTableCell name={row.objectName} prefix={row.objectPrefix} bucketName={row.bucketName} />
  },
  ...getColumn(),
  {
    headerName: "Дата",
    fieldName: "validityPeriod",
    renderCell: (row: ObjectPermissonsModel) => <DateTableCell value={row?.validityPeriod ? new Date(row.validityPeriod) : null} />
  }
];

const cssRootName = "principal-permissions-table";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const PrincipalPermissionsTable: FC<PrincipalPermissionsTableProps> = ({
  data,
  onPageChanged,
  dataLoading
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
          columns={columns}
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
