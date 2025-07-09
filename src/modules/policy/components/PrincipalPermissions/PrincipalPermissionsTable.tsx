import { FC, useCallback, useEffect, useState } from "react";
import { Text } from "@consta/uikit/Text";
import { UILoader } from "@UIKit";
import { createClassName } from "@share/helpers/styles.helper";
import "./PrincipalPermissions.scss";
import { ObjectPermissonsModel, TableItemsData } from "../../models/policy.model";
import { ColumnDef } from "../../services/dialogs/components/PermissionModal/PermissionModal.constants";
import { Table } from "@consta/uikit/Table";

interface PrincipalPermissionsTableProps {  
  data: TableItemsData<ObjectPermissonsModel>;
  columns: ColumnDef[];
  dataLoading: boolean;
}

const cssRootName = "principal-permissions-table";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const PrincipalPermissionsTable: FC<PrincipalPermissionsTableProps> = ({
  data,
  columns,
  dataLoading
}) => {

  return (
    <div className={cn()}>
      <div className={cn("table")}>
      <Table
        rows={data}
        columns={columns}
        stickyHeader
        isResizable
        size="m"
        className=""
      />        
        {/* {dataLoading && <div className={cn("spinner-container")}>
          <UILoader />
        </div>}
        {!dataLoading && noData && (
          <div className={cn("empty-data")}>
            Пусто
          </div>
        )} */}
      </div>
    </div>
  );
};
