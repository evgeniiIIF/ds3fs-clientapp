import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { primaryTextProps } from "@share/textProps";
import { UIText } from "@UIKit";
import { FC } from "react";
import "./PermissionTableRowGroup.scss";
import { columns } from "../../PermissionModal.constants";
import { ActionsAccessRightsEnum } from "modules/policy/models/policy.model";
import { PermissionTableRow } from "../PermissionTableRowList/PermissionTableRow";
import { ITableDataItem } from "../../../../../accessRights.service";
import { dateFormatted } from "../../../../../../helper/dateFormatted";

interface PermissionTableRowGroupProps {
  isActive: boolean;
  folderName?: string;
  items: ITableDataItem[];
  onDeleteMember: (id: string) => void;
  onAccessRightsClick: (value: ActionsAccessRightsEnum, memberItemId: string, memberId: string) => Promise<void>;
}
export const PermissionTableRowGroup: FC<PermissionTableRowGroupProps> = ({
  isActive,
  folderName = "Новая Папка 2025",
  items,
  onDeleteMember,
  onAccessRightsClick,
}) => {
  return (
    <>
      <tr className="permission-table-row-groupe-space"></tr>
      <tr 
          className={`permission-table-row-groupe-header ${!isActive ? "permission-table-row-groupe-bg" : ""}`}
      
      >
        <td
          colSpan={8}
        >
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
            isActive={isActive}
            itemActions={item.actions}
            itemPrincipalName={item.principalName}
            itemValidityPeriod={item.validityPeriod ? dateFormatted(item.validityPeriod) : null}
            columns={columns}
            itemId={item.id}
            itemPrincipalId={item.principalId}
            onDeleteMember={onDeleteMember}
            onAccessRightsClick={onAccessRightsClick}
          />
        );
      })}
      <tr>
        <td className="permission-table-row-groupe-space" colSpan={8}></td>
      </tr>
    </>
  );
};
