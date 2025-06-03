import { FC, useState } from "react";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { Checkbox } from "@consta/uikit/Checkbox";
import "./PolicyDialog.scss";
import { IconAdd } from "@consta/icons/IconAdd";
import { UIButton } from "@UIKit";
import { IFolderPermissionDialogProps } from "../dialogTypes";
import { ModalWindow } from "../modalWindow/ModalWindow";

const tableStructure = {
  columns: [
    "name",
    "download",
    "view",
    "edit",
    "delete",
    "viewVersions",
    "assigningRights",
    "endDate",
  ],
  folders: [
    {
      folderName: "folder1",
      isEditable: true,
      recipients: [
        {
          name: "vladimir",
          download: true,
          view: true,
          edit: true,
          delete: true,
          viewVersions: true,
          assigningRights: true,
          endDate: "31.05.2025",
        },
      ],
    },
  ],

};

export const FolderPermissionDialog: FC<IFolderPermissionDialogProps> = ({ test, resolve }) => {
  const [showParents, setShowParents] = useState<boolean>(false);
  console.log(test);
  return (
    <ModalWindow onClose={resolve}>
      <div className="policy-dialog">
        <span className="policy-dialog__title">Назначение прав</span>
        <div className="policy-dialog__current-folder">
          <IconFolderClosed />
          <div className="policy-dialog__current-folder__container">
            <span className="policy-dialog__folder-name">nameFolder</span>
            <span className="policy-dialog__folder-prefix">name Folder / prefix / prefix</span>
          </div>
        </div>
        <div className="policy-dialog__body">
          <div className="policy-dialog__actions">
            <div className="policy-dialog__select-recipient-type">
              <button className="policy-dialog__button-recipient-type">Пользователи</button>
              <button className="policy-dialog__button-recipient-type">Группы</button>
            </div>
            <div className="policy-dialog__show-parents">
              <Checkbox
                checked={showParents}
                onChange={() => setShowParents(!showParents)}
                // onClick={(e) => preventClick(e)}
              />
              <span className="policy-dialog__show-parents__title">Показать права на вышестоящие элементы</span>
            </div>
            <UIButton 
              label="Добавить"
              iconLeft={IconAdd}
              iconSize="s"
              customVariant={"green"}
            />
          </div>
          <div className="policy-dialog__table">
            <div className="recipient-table">
              <div 
                className="recipient-table__header"
                // style={{gridTemplateColumns: `${tableStructure.columns.length}`}}
              >
                {tableStructure.columns.map(col => {
                  return (
                    <div className="recipient-table__column" key={col}>{col}</div>
                  );
                })}
              </div>
              <div className="recipient-table__body">
                {tableStructure.folders.map(folder => {
                  return (
                    <div className="recipient-table__folder" key={folder.folderName}>
                      <span>{folder.folderName}</span>
                      <div className="recipient-table__recipients">
                        {folder.recipients.map(recipient => {
                          return (
                            <div className="recipient-table__recipient" key={recipient.name}>
                              {tableStructure.columns.map(col => {
                                return (
                                  <div className="recipient-table__sell" key={col}>{recipient[col as keyof typeof recipient]}</div>
                                );
                              })}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalWindow>
  );
};