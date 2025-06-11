import { UIText } from "@UIKit";
import { FC, useEffect, useState } from "react";
// import { PermissionTableItem } from "./PermissionTableItem/PermissionTableItem";
import {
  primaryTextProps,
  secondaryH3TextProps,
  secondaryTextProps,
} from "@share/textProps";
import { columns, data } from "./PermissionModal.constants";
import "./PermissionModal.scss";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { PermissionTable } from "./PermissionTable/PermissionTable";
import { BucketTreeFolder } from "@storage/models";
import { PermissionAddPanel } from "./PermissionAddPanel/PermissionAddPanel";
import { IAccessRightsDialogProps } from "../../policyDialogTypes";
import { ModalWindow } from "@common/dialogs/modalWindow/ModalWindow";
import { AccessRightsTableTabs } from "../accessRightsDialog/AccessRightsDialog";
import { PolicyDialogService } from "../../policyDialogs.service";

interface PermissionModalProps {
  isOpen: boolean;
  selectedFolder: BucketTreeFolder | null;
  onClose: () => void;
}

export const PermissionModal: FC<IAccessRightsDialogProps> = ({
  bucketId,
  selectedFolder,
  resolve,
}) => {




  const [isOpenAddPanel, setIsOpenAddPanel] = useState<boolean>(false);

  const closeAddPanel = () => {
    setIsOpenAddPanel(false);
  };

  useEffect(() => {
    console.log(columns, data, selectedFolder);
  }, []);
  console.log(selectedFolder);

  return (
    <ModalWindow
      onClose={resolve}
      // className="permission-ui-modal"
    >
      <div className="permission-modal">
        <div className="permission-modal__title">
          <UIText {...secondaryH3TextProps}>Назначение прав</UIText>
        </div>
        <div className="permission-modal__info">
          <div className="permission-modal__info-icon">
            <IconFolderClosed view="ghost" size="l" />
          </div>
          <div className="permission-modal__info-texts">
            <div className="permission-modal__info-name">
              <UIText {...secondaryTextProps}>Новая Папка 2025</UIText>
            </div>
            <div className="permission-modal__info-path">
              <UIText {...primaryTextProps}>
                Предприятие 1 / Актив 1 / Месторождение 1 / Куст 1 / Новая Папка
                2025
              </UIText>
            </div>
          </div>
        </div>
        <div className="permission-modal__body">
          <PermissionTable
            bucketId={bucketId}
            selectedFolder={selectedFolder}
            isActive={true}
          />
        </div>
        {/* {isOpenAddPanel && (
          <div className="permission-modal__add">
            <PermissionAddPanel membersType={membersType} />
          </div>
        )} */}
      </div>
    </ModalWindow>
  );
};
