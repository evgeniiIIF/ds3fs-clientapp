import { FC, useCallback, useRef, useState } from "react";
import { UICheckbox } from "@UIKit";
import { DatePicker } from "@consta/uikit/DatePicker";
import { IconCalendar } from "@consta/icons/IconCalendar";
import { PermissionTableRowItemName } from "./PermissionTableRowItemName/PermissionTableRowItemName";
import { ColumnDef, PermissionTableColumnType } from "../../PermissionModal.constants";
import { PolicyActions } from "../../../../../../models/model";
import "./PermissionTableRow.scss";

interface PermissionTableRowProps {
  isReadonly: boolean;
  actions: PolicyActions[];
  principalName: string;
  columns: ColumnDef[];
  itemId: string;
  principalId: string;
  onDeleteMember: (id: string) => void;
  onAccessRightsClick: (value: PolicyActions, memberItemId: string, memberId: string) => Promise<void>;
  expirationDate: Date | null;
  setExpirationDate: (date: Date | null) => void;
}

export const PermissionTableRow: FC<PermissionTableRowProps> = ({
  isReadonly,
  columns,
  actions,
  principalName,
  expirationDate,
  itemId,
  principalId,
  onDeleteMember,
  onAccessRightsClick,
  setExpirationDate
}) => {
  const [isDateSelectorOpen, setIsDateSelectorOpen] = useState<boolean>(false);
  const ref = useRef<HTMLDivElement>(null);

  const handleCalendarOpen = useCallback(() => {
    setIsDateSelectorOpen(!isDateSelectorOpen);
  }, [isDateSelectorOpen]);

  const setExpirationDateValue = useCallback((value: Date | null) => {
    setExpirationDate(value);
  }, [setExpirationDate]);

  return (
    <tr>
      {columns.map((col) => {
        return (
          <td
            className={`${isReadonly ? "permission-table-row-groupe-bg" : ""}`}
            key={col.fieldName}
            data-label={col.fieldName}
          >
            {(() => {
              switch (col.type) {
                case PermissionTableColumnType.action:
                  return (
                    <PermissionTableRowItemName isReadonly={isReadonly} text={principalName} onDeleteMember={onDeleteMember} itemId={itemId} />
                  );
                case PermissionTableColumnType.expiredDate:
                  return (
                    <div className="permission-table-row-date">
                      <div onClick={handleCalendarOpen} style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", position: "relative", cursor: "pointer" }}>
                        {!expirationDate && !isReadonly && <div className="permission-table-row-date__icon">
                          <IconCalendar view="secondary" size="s" />
                        </div>}
                        <DatePicker
                          className={!expirationDate ? "display-none" : "permission-table-row__date-value"}
                          dropdownClassName="z-index-1001"
                          ref={ref}
                          value={expirationDate}
                          onChange={setExpirationDateValue}
                          dropdownOpen={isDateSelectorOpen}
                          view="clear"
                          disabled={isReadonly}
                        />
                      </div>
                    </div>
                  );
                case PermissionTableColumnType.permission: {
                  const action = col.fieldName as PolicyActions;
                  return (
                    <UICheckbox
                      checked={actions.includes(action)}
                      onChange={() => { onAccessRightsClick(action, itemId, principalId); }}
                      size="xs"
                      disabled={isReadonly}
                    />
                  );
                }
                default:
                  return null;
              }
            })()}
          </td>
        );
      })}
    </tr>
  );
};
