import { FC, useCallback, useRef, useState } from "react";
import { UICheckbox } from "@UIKit";
import { DatePicker } from "@consta/uikit/DatePicker";
import { createClassName } from "@share/helpers/styles.helper";
import { ReactComponent as IconCalendar } from "../../../../../../../../assets/images/calendar.svg";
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

const cssRootName = "permission-table-row";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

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
  const onDropdownOpen = useCallback((open: boolean) => {
    setIsDateSelectorOpen(open);
    if (open) {
      ref.current?.focus();
    }
  }, []);

  const handleCalendarOpen = () => {
    setIsDateSelectorOpen(true);
  };

  const setExpirationDateValue = useCallback((value: Date | null) => {
    setExpirationDate(value);
  }, [setExpirationDate]);

  return (
    <tr className={cn()}>
      {columns.map((col) => {
        return (
          <td
            className={`${isReadonly ? "permission-table-row-groupe__bg" : ""}`}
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
                    <div className={cn("date")}>
                      <div onClick={handleCalendarOpen} style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", position: "relative", cursor: "pointer" }}>
                        {!expirationDate && !isReadonly && <div className={cn("date-icon")}>
                          <IconCalendar />
                        </div>}
                        <DatePicker
                          className={!expirationDate ? "display-none" : cn("date-value")}
                          dropdownClassName="z-index-1001"
                          ref={ref}
                          value={expirationDate}
                          onClick={(e) => e.stopPropagation()}
                          onChange={setExpirationDateValue}
                          dropdownOpen={isDateSelectorOpen}
                          onDropdownOpen={onDropdownOpen}
                          view="clear"
                          disabled={isReadonly}
                          minDate={new Date()}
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
