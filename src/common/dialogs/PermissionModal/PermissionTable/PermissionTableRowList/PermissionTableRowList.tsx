import { FC } from "react";
import {
  columns,
  PermissionTableColType,
} from "../../PermissionModal.constants";
import { UICheckbox, UIText } from "@UIKit";
import { PermissionTableRowItemName } from "./PermissionTableRowItemName/PermissionTableRowItemName";
import { IconCalendar } from "@consta/icons/IconCalendar";
import "./PermissionTableRowList.scss";
import { primaryTextProps } from "@share/textProps";

interface PermissionTableRowListProps {
  itemActions: any[];
  itemPrincipalName: string;
  itemValidityPeriod: string | null;
  columns: typeof columns;
}

export const PermissionTableRowList: FC<PermissionTableRowListProps> = ({
  columns,
  itemActions,
  itemPrincipalName,
  itemValidityPeriod,
}) => {
  return (
    <tr>
      {columns.map((col) => {
        return (
          <td key={col.accessor} data-label={col.accessor}>
            {(() => {
              switch (col.type) {
                case PermissionTableColType.INFO:
                  return (
                    <PermissionTableRowItemName text={itemPrincipalName} />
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
                      onChange={() => {}}
                      size="xs"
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
