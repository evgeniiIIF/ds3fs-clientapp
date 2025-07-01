import { FC } from "react";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { primaryTextProps } from "@share/textProps";
import { UIText } from "@UIKit";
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
  onDeleteMember: (id: string) => void;
  onAccessRightsClick: (value: PolicyActions, memberItemId: string, memberId: string) => Promise<void>;
  setExpirationDate: (value: Date | null, item: ITableDataItem) => void;
}

export const PermissionTableRowGroup: FC<PermissionTableRowGroupProps> = ({
  isActive,
  folderName,
  items,
  columns,
  onDeleteMember,
  onAccessRightsClick,
  setExpirationDate
}) => {
  return (
    <>
      <tr className="permission-table-row-groupe-space"></tr>
      <tr className={`permission-table-row-groupe-header ${!isActive ? "permission-table-row-groupe-bg" : ""}`}>
        <td colSpan={8}>
          <div className="permission-table-row-groupe-top">
            <div className="permission-table-row-groupe-top__icon">
              <IconFolderClosed view="ghost" size="s" />
            </div>
            <div className="permission-table-row-groupe-top__text">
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
            onDeleteMember={onDeleteMember}
            onAccessRightsClick={onAccessRightsClick}
            setExpirationDate={(value) => setExpirationDate(value, item)}
          />
        );
      })}
      <tr>
        <td className="permission-table-row-groupe-space" colSpan={8}></td>
      </tr>
    </>
  );
};
