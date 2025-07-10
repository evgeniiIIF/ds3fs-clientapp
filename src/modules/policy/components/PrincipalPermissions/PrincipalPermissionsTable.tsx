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
      width: 100,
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
    renderCell: (row: ObjectPermissonsModel) => <FolderInfoTableCell name={row.objectName} prefix={row.objectPrefix} />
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
      <div className={cn("table")} style={{ position: "relative", height: "750px" }}>
        <STable
          columns={columns}
          data={data}
        ></STable>
        {/* <table>
          <thead>
            <tr>
              {columns.map((column, i) => {
                return (
                  <th key={`${column.fieldName}${i}`} style={{ maxWidth: column.width ?? "auto", width: column.width ?? "auto" }}>
                    <Text view="primary" size="xs" weight="regular">
                      {column.headerName}
                    </Text>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {(data?.items ?? []).map((item: ObjectPermissonsModel) => {
              return <tr key={item.id}>
                {columns.map((column, i) => {
                  let value: string | number[] = "";
                  if (!column.renderCell && column.fieldName) {
                    const key: keyof ObjectPermissonsModel = column.fieldName;
                    value = item[key] ?? "";
                  }
                  return (
                    <td
                      style={{ maxWidth: column.width ?? "auto", width: column.width ?? "auto" }}
                      key={`${column.fieldName}${i}`}
                    >
                      {value}
                      {column.renderCell ? column.renderCell(item) : value}
                    </td>
                  );
                })}
              </tr>;
            })}
          </tbody>
        </table> */}
        <div style={{ display: "flex", flexDirection: "row" }}>
          {!!data && <div>
            Всего: {data?.totalCount ?? ""}
          </div>}
          <Pagination
            value={currentPage}
            onChange={handleChangePage}
            items={data?.totalPages}
            visibleCount={5}
            arrows={[true, true]}
            outerMostArrows={[currentPage > 1, currentPage < 5]}
            size="s"
          />
        </div>
        {dataLoading && <div style={{ 
          position: "absolute", top: "0", left: "0", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
          backgroundColor: "rgba(255, 255, 255, 0.2)"
        }}>
          <UILoader></UILoader>
        </div>
        }
      </div>
    </div>
  );
};
