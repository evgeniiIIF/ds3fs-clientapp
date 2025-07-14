import { FC, useCallback, useEffect, useState } from "react";
import { Text } from "@consta/uikit/Text";
import { UIButton, UICheckbox, UILoader } from "@UIKit";
import { IconAdd } from "@consta/icons/IconAdd";
import { createClassName } from "@share/helpers/styles.helper";
import { ObjectPermissions, PrincipalType } from "../../../../../models/policy.model";
import { PolicyActions } from "../../../../../models/model";
import { ITableData, ITableDataItem, accessRightsService } from "../../../../accessRights.service";
import { PolicyDialogService } from "../../../policyDialogs.service";
import { PermissionTableRowGroup } from "./PermissionTableRowGroup/PermissionTableRowGroup";
import { PermissionTableRow } from "./PermissionTableRowList/PermissionTableRow";
import { ColumnDef, getGroupColumns, getUserColumns, PermissionTableColumnType } from "../PermissionModal.constants";
import "./PermissionTable.scss";

interface PermissionTableProps {
  bucketId: string;
  folderId: string;
  isActive: boolean;
}

class CancelationToken {
  constructor() {
    this.cancel = false;
  }
  public abort() {
    this.cancel = true;
  }
  public cancel: boolean;
}

const getPrincipalName = (principalType: PrincipalType) => {
  switch (principalType) {
    case PrincipalType.User:
      return "Пользователи";
    case PrincipalType.Group:
      return "Группы";
    default:
      return "";
  }
};

const pageTabs: PrincipalType[] = [
  PrincipalType.User,
  PrincipalType.Group
];

const cssRootName = "permission-table";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const PermissionTable: FC<PermissionTableProps> = ({
  bucketId,
  folderId
}) => {
  const [showInheritedRights, setShowInheritedRights] = useState<boolean>(false);
  const [principalType, setPrincipalType] = useState<PrincipalType>(PrincipalType.User);
  const [tableData, setTableData] = useState<ITableData[]>([]);
  const [tableDataError, setTableDataError] = useState<boolean>(false);
  const [dataLoading, setDataLoading] = useState<boolean>(true);
  const [columns, setColumns] = useState<ColumnDef[]>([]);

  useEffect(() => {
    setColumns(principalType === PrincipalType.User
      ? getUserColumns(!folderId)
      : getGroupColumns(!folderId)
    );
  }, [principalType, folderId]);

  const getObjectAccessRights = useCallback(async (type: PrincipalType, token: CancelationToken) => {
    setDataLoading(true);
  
    const response = await accessRightsService.getMembersAccessRight(type, bucketId, folderId);
    if (token.cancel) {
      return;
    }
    setTableDataError(!response.success);
    setTableData(response.data ?? []);

    setDataLoading(false);
  }, [bucketId, folderId]);

  const getObjectInheritedAccessRights = useCallback(async (type: PrincipalType, token: CancelationToken) => {
    setDataLoading(true);
    const response = await accessRightsService.getInheritedPermissions(type, bucketId, folderId);
    if (token.cancel) {
      return;
    }
    setTableDataError(!response.success);
    setTableData(response.data ?? []);

    setDataLoading(false);
  }, [bucketId, folderId]);

  useEffect(() => {
    let token = new CancelationToken();
    (async () => {
      if (showInheritedRights) {
        await getObjectInheritedAccessRights(principalType, token);
      } else {
        await getObjectAccessRights(principalType, token);
      }
    })();
    return () => {
      token.abort();
    };
  }, [principalType, showInheritedRights, getObjectAccessRights, getObjectInheritedAccessRights]);

  const openAddPanel = async () => {
    const res = await PolicyDialogService.showAddParticipantsDialog(principalType, bucketId, folderId);
    if (!res?.needReload) {
      return;
    }

    if (showInheritedRights) {
      await getObjectInheritedAccessRights(principalType, new CancelationToken());
    } else {
      await getObjectAccessRights(principalType, new CancelationToken());
    }
  };

  const handleInheritedRightsChanged = useCallback(async () => {
    setTableData([]);
    setShowInheritedRights(prev => {
      return !prev;
    });
  }, []);

  const handleAccessRightsClick = async (value: PolicyActions, item: ITableDataItem) => {
    const currentActions = item.actions.includes(value)
      ? item.actions.filter(item => item !== value)
      : [...item.actions, value];

    item.actions = currentActions;
    setTableData((prev) => {
      return prev.map(t => {
        const current = t.items.find(i => i.id === item?.id);
        return !current ? t : { ...t };
      });
    });

    const objectPermissions: ObjectPermissions = {
      validityPeriod: item.validityPeriod,
      actions: item.actions,
    };

    await accessRightsService.savePrincipalPermissions(
      item.principalId,
      principalType,
      objectPermissions,
      bucketId,
      folderId
    );
  };

  const toggleAllAccessRights = async (item: ITableDataItem) => {
    const valueActions = columns.filter(col => col.type === PermissionTableColumnType.permission).map(col => col.fieldName as PolicyActions);
    const currentActions: PolicyActions[] = valueActions.every(action => item.actions.includes(action)) 
      ? [] 
      : valueActions;

    item.actions = currentActions;
    setTableData((prev) => {
      return prev.map(t => {
        const current = t.items.find(i => i.id === item?.id);
        return !current ? t : { ...t };
      });
    });

    const objectPermissions: ObjectPermissions = {
      validityPeriod: item.validityPeriod,
      actions: item.actions,
    };

    await accessRightsService.savePrincipalPermissions(
      item.principalId,
      principalType,
      objectPermissions,
      bucketId,
      folderId
    );
  };

  const handleChangeExpirationDate = async (date: Date | null, item: ITableDataItem) => {
    item.validityPeriod = date;
    setTableData((prev) => {
      return prev.map(t => {
        const current = t.items.find(i => i.id === item?.id);
        return !current ? t : { ...t };
      });
    });

    const objectPermissions: ObjectPermissions = {
      validityPeriod: item.validityPeriod,
      actions: item.actions,
    };

    await accessRightsService.savePrincipalPermissions(
      item.principalId,
      principalType,
      objectPermissions,
      bucketId,
      folderId
    );
  };

  const handleDeleteMember = async (rightsObjectId: string) => {
    const newData = await accessRightsService.deletingMembersToGrantAccessRights(
      tableData,
      rightsObjectId,
      bucketId,
      folderId
    );

    setTableData(newData);
  };

  const getTabElement = useCallback((elementPrincipalType: PrincipalType) => {
    return (
      <div
        className={`${cn("tab")} ${principalType === elementPrincipalType ? cn("tab", "active") : ""}`}
        onClick={() => setPrincipalType(elementPrincipalType)}
      >
        <Text view={elementPrincipalType === principalType ? "secondary" : "primary"}>
          {getPrincipalName(elementPrincipalType)}
        </Text>
      </div>);
  }, [principalType]);

  const noData = tableData.length === 0;
  const hasParent = !!folderId;

  return (
    <div className={cn()}>
      <div className={cn("controls")}>
        <div className={cn("tabs")}>
          {pageTabs.map(t => {
            return (
              <div key={t}>
                {getTabElement(t)}
              </div>
            );
          })}
        </div>
        {hasParent && <div className={cn("controls-checkbox")}>
          <UICheckbox
            checked={showInheritedRights}
            label="Показать права на вышестоящие элементы"
            onChange={handleInheritedRightsChanged}
            size="xs"
          />
        </div>}
        <div className={cn("controls-button")}>
          <UIButton
            label={"Добавить"}
            iconLeft={IconAdd}
            iconSize="s"
            onClick={openAddPanel}
            view="primary"
          />
        </div>
      </div>
      <div className={cn("table")}>
        <table>
          <thead>
            <tr>
              {columns.map(column => {
                return (
                  <th key={column.fieldName} style={{ maxWidth: column.width ?? "auto", width: column.width ?? "auto" }}>
                    <Text  view="primary" size="xs" weight="regular">
                      {column.header}
                    </Text>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {!dataLoading ? (
              <>
                {!showInheritedRights ? (
                  <>
                    {tableData.filter(folder => folder.folderId === (folderId ? folderId : bucketId)).map(folder => {
                      return (
                        <>
                          {folder.items.map((item) => {
                            return (
                              <PermissionTableRow
                                isReadonly={false}
                                key={item.id}
                                actions={item.actions}
                                principalName={item.principalName}
                                principalId={item.principalId}
                                expirationDate={item.validityPeriod}
                                columns={columns}
                                itemId={item.id}
                                onDeleteMember={handleDeleteMember}
                                onAccessRightsClick={(value) => handleAccessRightsClick(value, item)}
                                toggleAllAccessRights={() => toggleAllAccessRights(item)}
                                setExpirationDate={(value) => handleChangeExpirationDate(value, item)}
                                principalType={principalType}
                              />
                            );
                          })}
                        </>
                      );
                    })}
                  </>
                ) : (
                  <>
                    {tableData.map(folder => {
                      return (
                        <PermissionTableRowGroup
                          key={folder.folderId}
                          folderName={folder.folderName}
                          isActive={folder.folderId === folderId}
                          items={folder.items}
                          onDeleteMember={handleDeleteMember}
                          onAccessRightsClick={handleAccessRightsClick}
                          toggleAllAccessRights={toggleAllAccessRights}
                          columns={columns}
                          setExpirationDate={handleChangeExpirationDate}
                          principalType={principalType}
                        />
                      );
                    })}
                  </>
                )}
              </>
            ) : (
              null
            )}
          </tbody>
        </table>
        {dataLoading && <div className={cn("spinner-container")}>
          <UILoader />
        </div>}
        {!dataLoading && noData && !tableDataError && (
          <div className={cn("empty-data")}>
            Нет данных
          </div>
        )}
        {!dataLoading && tableDataError && (
          <div className={cn("error-data")}>
            <Text view="alert">Ошибка получения данных</Text>
          </div>
        )}
      </div>
    </div>
  );
};
