import { UIButton, UICheckbox, UIText } from "@UIKit";
import { FC, useEffect, useState } from "react";
// import { PermissionTableItem } from "./PermissionTableItem/PermissionTableItem";
import {
  primaryTextProps,
  secondaryH3TextProps,
  secondaryTextProps,
} from "@share/textProps";
import { ModalWindow } from "@common/dialogs/modalWindow/ModalWindow";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { IconCalendar } from "@consta/icons/IconCalendar";
import { IconClose } from "@consta/icons/IconClose";
import { dateFormatted } from "../../../../helper/dateFormatted";
import { ActionsAccessRightsEnum, columns } from "./AccessRightsDialog.constants";
import "./AccessRightsDialog.scss";
import { IAccessRightsDialogProps } from "../../policyDialogTypes";
import { PolicyDialogService } from "../../policyDialogs.service";
// import { accessRightsService, ITableData, ITableDataItem, ITableDataItemActions } from "../../../../services/accessRights.service";
// import { DatePicker } from "@consta/uikit/DatePicker";

export enum AccessRightsTableTabs {
  USERS = "users",
  GROUPS = "groups",
}

export const actionsAccessRights = [
  ActionsAccessRightsEnum.GetListObject,
  ActionsAccessRightsEnum.EditFolder,
  ActionsAccessRightsEnum.DeleteFolder,
  ActionsAccessRightsEnum.Download,
  ActionsAccessRightsEnum.SetPermissions,
  ActionsAccessRightsEnum.GetFileVersions,
];

export const AccessRightsDialog: FC<IAccessRightsDialogProps> = ({
  bucketId,
  selectedFolder,
  resolve,
}) => {
  // const [showSuperiorRights, setShowSuperiorRights] = useState<boolean>(false);
  // const [superiorRightsReceived, setSuperiorRightsReceived] = useState<boolean>(false);
  // const [currentTab, setCurrentTab] = useState<AccessRightsTableTabs>(AccessRightsTableTabs.USERS);
  // const [tableData, setTableData] = useState<ITableData[]>([]);

  // useEffect(() => {
  //   getMembersAccessRight(currentTab);
  // }, []);

  // const getMembersAccessRight = async (membersType: AccessRightsTableTabs) => {
  //   const data = await accessRightsService.getMembersAccessRight(membersType, bucketId, selectedFolder?.id);
  //   if (data) {
  //     setTableData(data);
  //   }
  // };

  // const handleSuperiorRightsClick = async () => {
  //   if (!superiorRightsReceived && !showSuperiorRights && selectedFolder) {
  //     const data = await accessRightsService.getInheritedMembersAccessRight(bucketId, selectedFolder.id);
  //     if (data) {
  //       setTableData(data);
  //     }
  //     setSuperiorRightsReceived(true);
  //   }
  //   setShowSuperiorRights(!showSuperiorRights);
  // };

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

  // const handleAccessRightsClick = async (value: ITableDataItemActions, member: ITableDataItem) => {
  //   const newData = await accessRightsService.assigningAccessRightsToMembers(
  //     tableData,
  //     value,
  //     member,
  //     currentTab,
  //     bucketId,
  //     selectedFolder?.id
  //   );
  //   setTableData(newData);
  // };



  // const handleDeleteMember = async (rightsObjectId: string) => {
  //   const newData = await accessRightsService.deletingMembersToGrantAccessRights(
  //     tableData,
  //     rightsObjectId,
  //     bucketId,
  //     selectedFolder
  //   );
    
  //   setTableData(newData);
  // };

  // return (
  //   <ModalWindow
  //     onClose={resolve}
  //     // className="permission-ui-modal"
  //   >
  //     <div className="access-rights">
  //       <div className="access-rights__title">
  //         <UIText {...secondaryH3TextProps}>PermissionModal</UIText>
  //       </div>
  //       <div className="access-rights__info">
  //         <div className="access-rights__info-icon">
  //           <IconFolderClosed view="ghost" size="l" />
  //         </div>
  //         <div className="access-rights__info-texts">
  //           <div className="access-rights__info-name">
  //             <UIText {...secondaryTextProps}>Новая Папка 2025</UIText>
  //           </div>
  //           <div className="access-rights__info-path">
  //             <UIText {...primaryTextProps}>
  //               Предприятие 1 / Актив 1 / Месторождение 1 / Куст 1 / Новая Папка
  //               2025
  //             </UIText>
  //           </div>
  //         </div>
  //       </div>
  //       <div className="access-rights__body">
  //         <div className="access-rights__actions">
  //           <div className="access-rights__tabs">
  //             <button onClick={() => handleTabClick(AccessRightsTableTabs.USERS)}>Пользователи</button>
  //             <button onClick={() => handleTabClick(AccessRightsTableTabs.GROUPS)}>Группы</button>
  //           </div>
  //           <div className="access-rights__actions__container">
  //             <div className="access-rights__superior-rights">
  //               <UICheckbox 
  //                 checked={showSuperiorRights}
  //                 onClick={handleSuperiorRightsClick}
  //               />
  //               Показать права на вышестоящие элементы
  //             </div>
  //             <UIButton 
  //               onClick={handleAddButtonClick}
  //               label={"Добавить"}
  //             />
  //           </div>
  //         </div>
  //         {/* вынести таблицу в отдельный компонент */}
  //         <div className="access-rights-table">
  //           <div className="access-rights-table__header">
  //             {columns.map((item) => {
  //               return (
  //                 <div key={item.accessor}>{item.header}</div>
  //               );
  //             })}
  //           </div>
  //           <div className="access-rights-table__body">
  //             {tableData.length && tableData.filter(folder => showSuperiorRights || folder.folderId === (selectedFolder?.id ?? bucketId)).map(folder => {
  //               return (
  //                 <div className={`access-rights-table__folder ${folder.folderId !== (selectedFolder?.id ?? bucketId) ? "disabled" : ""}`} key={folder.folderName}>
  //                   <div>{folder.folderName}</div>
  //                   <div className="access-rights-table__participants">
  //                     {folder.items.map(item => {
  //                       return (
  //                         <div key={item.id} className="access-rights-table__participant">
  //                           <div style={{ display: "flex" }}>
  //                             <UIButton 
  //                               size="xs"
  //                               iconLeft={IconClose}
  //                               onClick={() => handleDeleteMember(item.id)}
  //                               onlyIcon
  //                             />
  //                             {item.principalName}
  //                           </div>
  //                           {item.actions.map(action => {
  //                             return ( 
  //                               <UICheckbox 
  //                                 key={action.type}
  //                                 checked={action.isChecked}
  //                                 onClick={() => handleAccessRightsClick(action, item)}
  //                               />
  //                             );
  //                           })}
  //                           {item.validityPeriod ? (
  //                             <div>{dateFormatted(item.validityPeriod)}</div>
  //                             ) : (
  //                               <div className="access-rights-table__participant__date">
  //                                 <UIButton 
  //                                   onlyIcon
  //                                   iconLeft={IconCalendar}
  //                                 />
  //                                 {/* <DatePicker onChange={} /> */}
  //                               </div>
  //                             )
  //                           }
  //                         </div>
  //                       );
  //                     })}
  //                   </div>
  //                 </div>
  //               );
  //             })}
  //           </div>
  //           {/* <UIButton
  //             onClick={saveAccessRights}
  //             label={"Применить"}
  //           /> */}
  //         </div>
  //         {/* <PermissionTable isActive={true} openAddPanel={openAddPanel} /> */}
  //       </div>
  //       {/* {isOpenAddPanel && (
  //         <div className="access-rights__add">
  //           <h1>Добавление пользователя</h1>
  //         </div>
  //       )} */}
  //     </div>
  //   </ModalWindow>
  // );
  return <></>;
};
