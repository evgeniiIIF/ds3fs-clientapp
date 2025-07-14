import { FC } from "react";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { primaryTextProps } from "@share/textProps";
import { createClassName } from "@share/helpers/styles.helper";
import { UIText } from "@UIKit";
import { PrincipalType } from "modules/policy/models/policy.model";
import { PermissionTableRow } from "../PermissionTableRowList/PermissionTableRow";
import { ITableDataItem } from "../../../../../accessRights.service";
import { PolicyActions } from "../../../../../../models/model";
import { ColumnDef } from "../../PermissionModal.constants";
import "./PermissionTableRowGroup.scss";

interface PermissionTableRowGroupProps {
  isActive: boolean;
  folderName?: string;
  items: ITableDataItem[];
  columns: ColumnDef[];
  principalType: PrincipalType,
  onDeleteMember: (id: string) => void;
  onAccessRightsClick: (value: PolicyActions, item: ITableDataItem) => Promise<void>;
  setExpirationDate: (value: Date | null, item: ITableDataItem) => void;
  handleToggleAllAccessRights: (item: ITableDataItem) => void;
}

const cssRootName = "permission-table-row-groupe";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const PermissionTableRowGroup: FC<PermissionTableRowGroupProps> = ({
  isActive,
  folderName,
  items,
  columns,
  principalType,
  onDeleteMember,
  onAccessRightsClick,
  setExpirationDate,
  handleToggleAllAccessRights
}) => {
  return (
    <>
      <tr className={cn("space")}></tr>
      <tr className={`${cn("header")} ${!isActive ? cn("bg") : ""}`}>
        <td colSpan={8}>
          <div className={cn("top")}>
            <div className={cn("top-icon")}>
              <IconFolderClosed view={!isActive ? "disabled" : "ghost"} size="s" />
            </div>
            <div className={cn("top-text")}>
              <UIText {...primaryTextProps}>{folderName}</UIText>
            </div>
          </div>
        </td>
      </tr>
      {items.map((item) => {
        return (
          <PermissionTableRow
            key={item.id}
            isReadonly={!isActive}
            actions={item.actions}
            principalName={item.principalName}
            expirationDate={item.validityPeriod}
            columns={columns}
            itemId={item.id}
            principalId={item.principalId}
            principalType={principalType}
            onDeleteMember={onDeleteMember}
            onAccessRightsClick={(value) => onAccessRightsClick(value, item)}
            handleToggleAllAccessRights={() => handleToggleAllAccessRights(item)}
            setExpirationDate={(value) => setExpirationDate(value, item)}
          />
        );
      })}
      <tr>
        <td className={cn("space")} colSpan={8}></td>
      </tr>
    </>
  );
};
