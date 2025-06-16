import { FC, useEffect, useState } from "react";
import { UIButton, UICheckbox, UILoader, UIText } from "@UIKit";
import { primaryTextProps, smallTextProps } from "@share/textProps";
import { BucketTreeFolder } from "@storage/models";
import {
  columns,
  PermissionTableColType,
} from "../PermissionModal.constants";
import "./PermissionTable.scss";
import { IconAdd } from "@consta/icons/IconAdd";
import { ITableData, accessRightsService } from "../../../../accessRights.service";
import { PolicyDialogService } from "../../../policyDialogs.service";
import { AccessRightsTableTabs } from "../../accessRightsDialog/AccessRightsDialog";
// import { IPolicyActionsItem } from "modules/policy/models/policy.model";
import { dateFormatted } from "../../../../../helper/dateFormatted";
import { ActionsAccessRightsEnum } from "../../accessRightsDialog/AccessRightsDialog.constants";
import { PermissionTableRowGroup } from "./PermissionTableRowGroup/PermissionTableRowGroup";
import { PermissionTableRow } from "./PermissionTableRowList/PermissionTableRow";

interface PermissionTableProps {
  bucketId: string;
  selectedFolder: BucketTreeFolder | null;
  isActive: boolean;
}

export enum PermissionTableTabs {
  USERS = "users",
  GROUPS = "groups",
}

export const PermissionTable: FC<PermissionTableProps> = ({
  bucketId,
  selectedFolder,
  isActive,
}) => {
  const [showSuperiorRights, setShowSuperiorRights] = useState<boolean>(false);
  const [membersType, setMembersType] = useState<AccessRightsTableTabs>(AccessRightsTableTabs.USERS);
  const [tableData, setTableData] = useState<ITableData[]>([]);
  const [dataLoading, setDataLoading] = useState<boolean>(true);

  useEffect(() => {
    getMembersAccessRight(membersType);
  }, [membersType]);

  const getMembersAccessRight = async (membersType: AccessRightsTableTabs) => {
    // ToDO добавить then catch. finally
    try {
      setDataLoading(true);
      console.log(dataLoading);
      const data = await accessRightsService.getMembersAccessRight(membersType, bucketId, selectedFolder?.id);
      if (data) {
        setTableData(data);
      }
      console.log(dataLoading);

    } catch {
      console.error("ошибка");
    } finally {
      setDataLoading(false);
    }
    console.log(dataLoading);

  };

  const openAddPanel = async () => {
    await PolicyDialogService.showAddParticipantsDialog(bucketId, selectedFolder?.id, membersType);
    setDataLoading(true);
    if (showSuperiorRights && selectedFolder) {
      const data = await accessRightsService.getInheritedMembersAccessRight(bucketId, selectedFolder.id);
      if (data) {
        setTableData(data);
      }
    } else {
      await getMembersAccessRight(membersType);
    }
    setDataLoading(false);
  };

  const handleSuperiorRightsClick = async () => {
    if (!showSuperiorRights && selectedFolder) {
      setDataLoading(true);
      const data = await accessRightsService.getInheritedMembersAccessRight(bucketId, selectedFolder.id);
      if (data) {
        setTableData(data);
      }
    }
    setShowSuperiorRights(!showSuperiorRights);
    setDataLoading(false);
  };

  // const handleAddButtonClick = async () => {
  //   //ToDO сделать сравнение id папки из tableData с id из selectedFolder
  //   const membersWithAccessRights = tableData[0]?.items.map(item => item.principalId) ?? [];
  //   await PolicyDialogService.showAddParticipantsDialog(bucketId, selectedFolder?.id, membersWithAccessRights, currentTab);
  //   // ToDO лучше сделать получение новых пользователей из модалки и локально добавить их в массив
  //   // чтобы не было скачков, после завершения ожидания ответа. ну а сам запрос убрать
  //   // сделать обработку ошибок на случай если какой-то пользователь не добавился
  //   getMembersAccessRight(currentTab);
  // };


  // const handleTabClick = async (tabType: AccessRightsTableTabs) => {
  //   getMembersAccessRight(tabType);
  //   setCurrentTab(tabType);
  // };

  const handleAccessRightsClick = async (value: ActionsAccessRightsEnum, memberItemId: string, memberId: string) => {
    const newData = await accessRightsService.assigningAccessRightsToMembers(
      tableData,
      value,
      memberItemId,
      memberId,
      membersType,
      bucketId,
      selectedFolder?.id
    );
    setTableData(newData);
  };



  const handleDeleteMember = async (rightsObjectId: string) => {
    const newData = await accessRightsService.deletingMembersToGrantAccessRights(
      tableData,
      rightsObjectId,
      bucketId,
      selectedFolder
    );
    
    setTableData(newData);
  };


//_______________________________________________
  // const setCurrentTab1 = (str: any) => {
  //   setCurrentTab(str);
  //   console.log(str);
  // };

  return (
    <div className="permission-table">
      <div className="permission-table__controls">
        <div className="permission-table__tabs">
          <div
            className={`permission-table__tab ${membersType === AccessRightsTableTabs.USERS ? "permission-table__tab--active" : ""}`}
            onClick={() => setMembersType(AccessRightsTableTabs.USERS)}
          >
            <UIText {...primaryTextProps} view="primary">
              Пользователи
            </UIText>
          </div>
          <div
            className={`permission-table__tab ${membersType === AccessRightsTableTabs.GROUPS ? "permission-table__tab--active" : ""}`}
            onClick={() => setMembersType(AccessRightsTableTabs.GROUPS)}
          >
            <UIText {...primaryTextProps} view="primary">
              Группы
            </UIText>
          </div>
        </div>
        <div className="permission-table__controls-checkbox">
          <UICheckbox
            checked={showSuperiorRights}
            label="Показать права на вышестоящие элементы"
            onChange={handleSuperiorRightsClick}
            size="xs"
          />
        </div>
        <div className="permission-table__controls-button">
          <UIButton
            label={"Добавить"}
            iconLeft={IconAdd}
            onClick={openAddPanel}
            view="primary"
          />
        </div>
      </div>
      <div className="permission-table__table">
        {dataLoading || tableData.length ? 
          <table>
            <thead>
              <tr>
                {columns.map((col) => {
                  return (
                    <th key={col.accessor}>
                      <UIText {...smallTextProps} view="primary">
                        {membersType === AccessRightsTableTabs.USERS &&
                        col.type === PermissionTableColType.INFO
                          ? col.header2
                          : col.header}
                      </UIText>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {!dataLoading ? (
                <>
                  {!showSuperiorRights ? (
                    <>
                      {tableData.filter(folder => folder.folderId === (selectedFolder?.id ?? bucketId)).map(folder => {
                        return (
                          <>
                            {folder.items.map((item) => {
                              return (
                                <PermissionTableRow
                                  isActive={true} 
                                  key={item.id}
                                  itemActions={item.actions}
                                  itemPrincipalName={item.principalName}
                                  itemPrincipalId={item.principalId}
                                  itemValidityPeriod={item.validityPeriod ? dateFormatted(item.validityPeriod ) : null}
                                  columns={columns}
                                  itemId={item.id}
                                  onDeleteMember={handleDeleteMember}
                                  onAccessRightsClick={handleAccessRightsClick}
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
                            isActive={folder.folderId === selectedFolder?.id} 
                            items={folder.items}
                            onDeleteMember={handleDeleteMember}
                            onAccessRightsClick={handleAccessRightsClick}
                          />
                        );
                      })}
                    </>
                  )}
                </>
              ) : (
                <UILoader />
              )}
              
              {/* {tableData.filter(folder => showSuperiorRights || folder.folderId === (selectedFolder?.id ?? bucketId)).map(folder => {
                return (
                  <div key={folder.folderId}>
                    {folder.items.map((item) => {
                      return (
                        <PermissionTableRow
                          isActive={false} 
                          key={item.id}
                          itemActions={item.actions}
                          itemPrincipalName={item.principalName}
                          itemPrincipalId={item.principalId}
                          itemValidityPeriod={item.validityPeriod ? dateFormatted(item.validityPeriod ) : null}
                          columns={columns}
                          itemId={item.id}
                          onDeleteMember={handleDeleteMember}
                          onAccessRightsClick={handleAccessRightsClick}
                        />
                      );
                    })}
                  </div>
                );
              })} */}
            </tbody>
          </table>
        :
        <div>{`${membersType === AccessRightsTableTabs.USERS ? "Пользователи" : "Группы"} не добавлены`}</div>
        }
        
      </div>
      {/* <div className="permission-table__table">
        <div className="permission-table__table-head">
          <div className="permission-table__table-row">
            {columns.map((col) => {
              return (
                <div key={col.accessor} className="permission-table__table-col">
                  <UIText {...smallTextProps} view="primary">
                    {col.header}
                  </UIText>
                </div>
              );
            })}
          </div>
        </div>
        <div className="permission-table__table-items">
          <div className="permission-table__table-item">
            {data.items.map((item) => {
              return (
                <div key={item.id} className="permission-table__table-row">
                  {columns.map((col) => {
                    return (
                      <div
                        key={col.accessor}
                        className="permission-table__table-col"
                        style={{ padding: "16px 0px" }}
                      >
                        <UICheckbox
                          checked={item.actions.includes(col.accessor)}
                          // label={col.accessor}
                          onChange={() => {}}
                          size="xs"
                        />
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div> */}
    </div>
  );
};
