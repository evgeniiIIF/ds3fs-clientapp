import { FC, useCallback, useRef, useState } from "react";
import { UICheckbox } from "@UIKit";
import { DatePicker } from "@consta/uikit/DatePicker";
import { IconClose } from "@consta/icons/IconClose";
import { createClassName } from "@share/helpers/styles.helper";
import { GlobalModalService, useDatePickerLocale } from "@share/index";
import { isDateExpired } from "@share/helpers";
import { PrincipalType } from "modules/policy/models/policy.model";
import { ReactComponent as IconCalendar } from "../../../../../../../../assets/images/calendar.svg";
import { PermissionTableRowItemName } from "./PermissionTableRowItemName/PermissionTableRowItemName";
import { ColumnDef, PermissionTableColumnType } from "../../PermissionModal.constants";
import { PolicyActions } from "../../../../../../models/model";
import { PolicyModalService } from "../../../../policyModal.service";
import "./PermissionTableRow.scss";

interface PermissionTableRowProps {
  isReadonly: boolean;
  actions: PolicyActions[];
  principalName: string;
  columns: ColumnDef[];
  itemId: string;
  principalId: string;
  principalType: PrincipalType,
  onDeleteMember: (id: string) => void;
  onAccessRightsClick: (value: PolicyActions) => Promise<void>;
  expirationDate: Date | null;
  setExpirationDate: (date: Date | null) => void;
  handleToggleAllAccessRights: (memberItemId: string, memberId: string) => void;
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
  principalType,
  onDeleteMember,
  onAccessRightsClick,
  handleToggleAllAccessRights,
  setExpirationDate
}) => {
  const [isDateSelectorOpen, setIsDateSelectorOpen] = useState<boolean>(false);
  const locale = useDatePickerLocale();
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
    if (value) {
      value.setDate(value.getDate() + 1);
      value.setSeconds(value.getSeconds() - 1);
    }
    setExpirationDate(value);
  }, [setExpirationDate]);

  const handleClearExpirationDate = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setExpirationDateValue(null);
  };

  const requiredActions = columns
    .filter(col => col.type === PermissionTableColumnType.permission)
    .map(col => col.fieldName as PolicyActions);

  const allSelected = requiredActions.every(action => actions.includes(action));

  const handleShowUserFoldersAccess = useCallback(async (userId: string, viewName: string) => {  
    await PolicyModalService.showPermissionsDialog(userId, viewName, "", principalType);
  }, [principalType]);

  const dateExpired = expirationDate ? isDateExpired(new Date(expirationDate)) : false;

  return (
    <tr className={`${cn()} ${dateExpired ? "expired" : ""}`}>
      {columns.map((col) => {
        return (
          <td
            className={`${isReadonly ? "permission-table-row-groupe__bg" : ""}`}
            style={{ maxWidth: col.width ?? "auto", width: col.width ?? "auto" }}
            key={col.fieldName}
            data-label={col.fieldName}
          >
            {(() => {
              switch (col.type) {
                case PermissionTableColumnType.action:
                  return (
                    <PermissionTableRowItemName
                      getUserInfo={() => GlobalModalService.showUserInfoDialog(principalId)}
                      allSelected={allSelected}
                      isReadonly={isReadonly}
                      principalType={principalType}
                      text={principalName}
                      onDeleteMember={onDeleteMember}
                      handleToggleAllAccessRights={() => handleToggleAllAccessRights(itemId, principalId)}
                      itemId={itemId}
                      onShowPrincipleFoldersAccessClick={() => handleShowUserFoldersAccess(principalId, principalName)}
                    />
                  );
                case PermissionTableColumnType.expiredDate:
                  return (
                    <div className={cn("date")}>
                      <div onClick={handleCalendarOpen} style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", position: "relative", cursor: "pointer" }}>
                        {!expirationDate && !isReadonly && <div className={cn("date-icon")}>
                          <IconCalendar />
                        </div>}
                        <DatePicker
                          locale={locale}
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
                        {expirationDate && !isReadonly && (
                          <button className={cn("date-clear")} onClick={handleClearExpirationDate}>
                            <IconClose view="primary" size="s" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                case PermissionTableColumnType.permission: {
                  const action = col.fieldName as PolicyActions;
                  return (
                    <UICheckbox
                      checked={actions.includes(action)}
                      onChange={() => onAccessRightsClick(action)}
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
