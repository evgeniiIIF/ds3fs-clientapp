import { FC } from "react";
import {
  columns,
  PermissionTableColType,
} from "../../PermissionModal.constants";
import { UICheckbox, UIText } from "@UIKit";
import { PermissionTableRowItemName } from "./PermissionTableRowItemName/PermissionTableRowItemName";
import { IconCalendar } from "@consta/icons/IconCalendar";
import "./PermissionTableRow.scss";
import { primaryTextProps } from "@share/textProps";
import { ActionsAccessRightsEnum } from "modules/policy/models/policy.model";

interface PermissionTableRowProps {
  isActive: boolean;
  itemActions: any[];
  itemPrincipalName: string;
  itemValidityPeriod: string | null;
  columns: typeof columns;
  itemId: string;
  itemPrincipalId: string;
  onDeleteMember: (id: string) => void;
  onAccessRightsClick: (value: ActionsAccessRightsEnum, memberItemId: string, memberId: string) => Promise<void>;
}

export const PermissionTableRow: FC<PermissionTableRowProps> = ({
  isActive,
  columns,
  itemActions,
  itemPrincipalName,
  itemValidityPeriod,
  itemId,
  itemPrincipalId,
  onDeleteMember,
  onAccessRightsClick,
}) => {
  return (
    <tr>
      {columns.map((col) => {
        return (
          <td
            className={`${!isActive ? "permission-table-row-groupe-bg" : ""}`}
            key={col.accessor}
            data-label={col.accessor}
          >

            {(() => {
              switch (col.type) {
                case PermissionTableColType.INFO:
                  return (
                    <PermissionTableRowItemName isActive={isActive} text={itemPrincipalName} onDeleteMember={onDeleteMember} itemId={itemId} />
                  );
                case PermissionTableColType.DATE:
                  return (
                    <div className="permission-table-row-date">
                      {itemValidityPeriod ? (
                        <div className="permission-table-row-date__text">
                          <UIText {...primaryTextProps} view="primary">
                            {itemValidityPeriod}
                          </UIText>
                        </div>
                      ) : (
                        <div className="permission-table-row-date__icon">
                          <IconCalendar view="secondary" size="s" />
                        </div>
                      )}
                    </div>
                  );
                default:
                  return (
                    <UICheckbox
                      checked={itemActions.includes(col.accessor)}
                      // label={col.accessor}
                      onChange={() => {onAccessRightsClick(col.accessor as ActionsAccessRightsEnum, itemId, itemPrincipalId);}}
                      size="xs"
                      disabled={!isActive}
                    />
                  );
              }
            })()}
          </td>
        );
      })}
    </tr>
  );
};
