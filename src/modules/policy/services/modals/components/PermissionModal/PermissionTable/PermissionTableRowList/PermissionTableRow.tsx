import { FC, useCallback } from "react";
import { UICheckbox } from "@UIKit";
import { createClassName } from "@share/helpers/styles.helper";
import { GlobalModalService } from "@share/index";
import { isDateExpired } from "@share/helpers";
import { PrincipalType } from "@share/models/member.model";
import { PermissionTableRowItemName } from "./PermissionTableRowItemName/PermissionTableRowItemName";
import { ColumnDef, PermissionTableColumnType } from "../../PermissionModal.constants";
import { PolicyActions } from "../../../../../../models/model";
import { PolicyModalService } from "../../../../policyModal.service";
import "./PermissionTableRow.scss";
import { PermissionTableRowItemDate } from "./PermissionTableRowItemDate/PermissionTableRowItemDate";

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
  const requiredActions = columns
    .filter(col => col.type === PermissionTableColumnType.permission)
    .map(col => col.fieldName as PolicyActions);

  const allSelected = requiredActions.every(action => actions.includes(action));

  const handleShowUserFoldersAccess = useCallback(async (userId: string, viewName: string) => {
    await PolicyModalService.showPermissionsDialog(userId, viewName, "", principalType);
  }, [principalType]);

  const dateExpired = expirationDate ? isDateExpired(new Date(expirationDate)) : false;

  const isAllRights = (col: ColumnDef) => col.fieldName !== PolicyActions.AllRights && actions.some(action => action === PolicyActions.AllRights);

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
                    <PermissionTableRowItemDate
                      isReadonly={isReadonly}
                      expirationDate={expirationDate}
                      setExpirationDate={setExpirationDate}
                    />
                  );
                case PermissionTableColumnType.permission: {
                  const action = col.fieldName as PolicyActions;
                  return (
                    <UICheckbox
                      checked={actions.includes(action)}
                      onChange={() => onAccessRightsClick(action)}
                      size="xs"
                      disabled={isReadonly || isAllRights(col)}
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
