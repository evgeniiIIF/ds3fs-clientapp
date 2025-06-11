import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { primaryTextProps } from "@share/textProps";
import { UIText } from "@UIKit";
import { FC } from "react";
import "./PermissionTableRowGroup.scss";
import { columns, dataForGroup } from "../../PermissionModal.constants";
import { PermissionTableRow } from "../PermissionTableRow/PermissionTableRow";

interface PermissionTableRowGroupProps {
  isActive: boolean;
  folderName?: string;
}
export const PermissionTableRowGroup: FC<PermissionTableRowGroupProps> = ({
  isActive,
  folderName = "Новая Папка 2025",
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
      {dataForGroup.items.map((item) => {
        return (
          <PermissionTableRow
            key={item.id}
            isActive={isActive}
            itemActions={item.actions}
            itemPrincipalName={item.principalName}
            itemValidityPeriod={item.validityPeriod}
            columns={columns}
          />
        );
      })}
      <tr>
        <td className="permission-table-row-groupe-space" colSpan={8}></td>
      </tr>
    </>
  );
};
