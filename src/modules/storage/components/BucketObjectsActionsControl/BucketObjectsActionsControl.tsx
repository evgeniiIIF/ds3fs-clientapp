import React, { ChangeEvent, FC, useCallback, useEffect, useRef, useState } from "react";
import { globalService } from "@share/services/globalService";
import { UIButton, UIDropdown, UIIconButton } from "@UIKit";
import { IconRevert } from "@consta/icons/IconRevert";
import { IconTrash } from "@consta/icons/IconTrash";
import { IconAdd } from "@consta/icons/IconAdd";
import { IconLock } from "@consta/icons/IconLock";
import { IconFolders } from "@consta/icons/IconFolders";
import { IconPanelLeft } from "@consta/icons/IconPanelLeft";
import { IconClose } from "@consta/icons/IconClose";
import { IconHamburger } from "@consta/icons/IconHamburger";
import { IconBook } from "@consta/icons/IconBook";
import { IconDocFilled } from "@consta/icons/IconDocFilled";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { IconUpload } from "@consta/icons/IconUpload";
import { Modal } from "@consta/uikit/Modal";
import { useObservable } from "@share/hooks";
import { exploreStateService, NavigationState } from "@storage/states/exploreState.service";
import { DeviceSize, StateType } from "@storage/states/model";
import { useUserActions } from "@storage/hooks/useUserActions";
import { useTranslation } from "react-i18next";
import { loadBucketObjects } from "@storage/slices/bucketObjects/bucketObjects-action";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { useSettings } from "@storage/context/SettingsContext";
import { storageService, uploadFileService } from "@storage/services";
import { getCurrentFolder, getSelectedToDelete } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { UploadFile, UploadFileState } from "@storage/models";
import { BucketFolder, TreeItem, TreeTypes } from "@storage/slices/bucketObjects/bucketObjects-types";
import { SearchPanel } from "./components/SearchPanel/SearchPanel";
import { NotificationButton } from "./components/NotificationButton";
import { LanguageSelect } from "../LanguageSelect/LanguageSelect";
import { SettingsMenu } from "../SettingsMenu/SettingsMenu";
import "./BucketObjectsActionsControl.scss";

export interface IBucketObjectsActionsControlProps {
  onDelete: () => void;
  onCreateFolder: () => void;
  onMoveFolder: () => void;
  uploadFiles: (files: FileList) => void;
  toggleShowSideBar: (value: boolean) => void;
  onAccessRights: () => void;
  onFolderChangesLog: () => void;
}

interface UploadStates {
  hasActive: boolean;
  hasErrors: boolean;
}

export const BucketObjectsActionsControl: FC<IBucketObjectsActionsControlProps> = ({
  onDelete,
  onCreateFolder,
  onMoveFolder,
  uploadFiles,
  toggleShowSideBar,
  onAccessRights,
  onFolderChangesLog
}) => {
  const currentState = useObservable<NavigationState>(exploreStateService.currentState);
  const isShowUploadingPanel = useObservable<boolean>(uploadFileService.showUploadingPanel);
  const uploads = useObservable<UploadFile[]>(uploadFileService.uploads);
  const dispatch = useAppDispatch();
  const { bucketId, prefix, search } = useAppSelector(state => state.bucketObjects);
  const currentFolder: BucketFolder = useAppSelector(getCurrentFolder);
  const selectedToDelete: TreeItem[] = useAppSelector(getSelectedToDelete);

  const currentSize = useObservable<DeviceSize>(globalService.deviceSize);

  const { withNotifications } = useSettings();
  const userActions = useUserActions(prefix);

  const [createDisabled, setCreateDisabled] = useState<boolean>(false);
  const [moveFolderDisabled, setMoveFolderDisabled] = useState<boolean>(false);
  const [uploadDisabled, setUploadDisabled] = useState<boolean>(false);
  const [openMobileMenu, setOpenMobileMenu] = useState<boolean>(false);
  const [uploadStates, setUploadStates] = useState<UploadStates>({
    hasActive: false,
    hasErrors: false,
  });

  const [deleteButtonVisibility, setDeleteButtonVisibility] = useState<boolean>(false);
  const [createFolderButtonVisibility, setCreateFolderButtonVisibility] = useState<boolean>(false);
  const [moveFolderButtonVisibility, setMoveFolderButtonVisibility] = useState<boolean>(false);
  const [uploadButtonVisibility, setUploadButtonVisibility] = useState<boolean>(false);
  const [policyButtonVisibility, setPolicyButtonVisibility] = useState<boolean>(false);

  const { t } = useTranslation();

  const uploadFilesRef = useRef<HTMLInputElement | null>(null);
  const uploadDirRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setCreateFolderButtonVisibility(userActions?.create ?? false);
    setMoveFolderButtonVisibility(userActions?.moveFolder ?? false);
    setUploadButtonVisibility(userActions?.upload ?? false);
    setPolicyButtonVisibility(userActions?.policy ?? false);

    const isAllSelectedFoldersDeletion = selectedToDelete.every((f) => f.type === TreeTypes.folder && (f as BucketFolder).isDelete === false);

    if (selectedToDelete.length && isAllSelectedFoldersDeletion) {
      setDeleteButtonVisibility(false); // Запрет на удаление если каждая выделенная папка имеет запрет
    } else {
      setDeleteButtonVisibility(userActions?.delete ?? false);
    }

    if (!prefix) {
      setMoveFolderDisabled(true); // Всегда блокируем для корневой папки
    } else {
      setMoveFolderDisabled(currentFolder?.isMove !== undefined ? !currentFolder.isMove : false);
    }
  }, [userActions, prefix, currentFolder?.isMove, selectedToDelete]);


  useEffect(() => {
    const isExploreInvisible = currentState.hasStateType(StateType.FileView) && currentState.hasStateParam("FileVerisons");
    setCreateDisabled(isExploreInvisible);
    setUploadDisabled(isExploreInvisible);
  }, [currentState]);

  useEffect(() => {
    setUploadStates({
      hasActive: uploads.some((t) => t.state === UploadFileState.Progress),
      hasErrors: uploads.some((t) => t.state === UploadFileState.Error),
    });
  }, [uploads]);

  const uploadFile = () => {
    if (uploadFilesRef.current) {
      uploadFilesRef.current.value = "";
      uploadFilesRef.current.click();
    }
  };

  const uploadFilesHandler = () => {
    if (!uploadFilesRef?.current?.files) return;
    uploadFiles(uploadFilesRef?.current?.files);
  };

  const uploadDir = () => {
    if (uploadDirRef.current) {
      uploadDirRef.current.value = "";
      uploadDirRef.current.click();
    }
  };

  const uploadDirHandler = async (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!e.target.files) return;
    const dataTransfer = uploadFileService.createDataTransfer(Array.from(e.target.files));
    uploadFiles(await uploadFileService.getDataTransferFiles(dataTransfer, "drop") as FileList);
  };

  const showUploadingPanel = () => {
    uploadFileService.setUploadingPanelState(!isShowUploadingPanel);
  };

  const getUploadStatus = useCallback(() => {
    if (uploadStates.hasErrors) return "danger";
    if (uploadStates.hasActive) return "success";
    return "no-active";
  }, [uploadStates.hasErrors, uploadStates.hasActive]);

  const allDefBtn = () => {
    return <>
      {deleteButtonVisibility && <UIButton
        label={`${t("buttons.delete")} ${selectedToDelete.length > 0 ? ` (${selectedToDelete.length})` : ""}`}
        iconLeft={IconTrash}
        data-testid={"header-delete-btn"}
        onClick={() => onDelete()}
        disabled={!selectedToDelete.length}
        customVariant="gray"
      />}

      <UIButton
        label={t("buttons.update")}
        data-testid={"header-refresh-btn"}
        iconLeft={IconRevert}
        onClick={() => dispatch(loadBucketObjects({
          storageService,
          bucketId: bucketId ?? "",
          prefix: prefix
        }))}
        view="ghost"
      />

      {createFolderButtonVisibility && <UIButton
        label={t("buttons.createFolder")}
        iconLeft={IconAdd}
        data-testid={"header-create-btn"}
        onClick={() => onCreateFolder()}
        view="ghost"
        disabled={createDisabled}
      />}

      {moveFolderButtonVisibility && <UIButton
        label={t("buttons.moving")}
        data-testid={"header-move-btn"}
        iconLeft={IconFolders}
        onClick={() => onMoveFolder()}
        view="ghost"
        disabled={moveFolderDisabled}
      />}

      {uploadButtonVisibility &&
        <div className="upload-button">
          <UIDropdown
            buttonProps={{
              label: t("buttons.upload"),
              iconLeft: IconUpload,
              disabled: uploadDisabled,
              customVariant: "green",
              view: "primary",
            }}
            contextMenuProps={{
              items: [
                {
                  groupId: 0,
                  label: t("buttons.uploadFile"),
                  rightIcon: IconDocFilled,
                  onClick: uploadFile
                },
                {
                  groupId: 0,
                  label: t("buttons.uploadDir"),
                  rightIcon: IconFolderClosed,
                  onClick: uploadDir
                },
                {
                  groupId: 1,
                  label: "Просмотреть все",
                  rightIcon: IconUpload,
                  onClick: showUploadingPanel,
                },
              ],
              getItemLabel: (item) => item.label,
              getItemRightIcon: (item) => item.rightIcon,
            }}
          />
          <div className="upload-button__state">
            <div className={getUploadStatus()}></div>
          </div>
        </div>
      }

      <input hidden type="file" multiple ref={uploadFilesRef} onChange={() => uploadFilesHandler()} />
      <input
        hidden
        type="file"
        multiple
        {...{
          webkitdirectory: "",
          directory: ""
        } as React.InputHTMLAttributes<HTMLInputElement>}
        ref={uploadDirRef}
        onChange={(e) => uploadDirHandler(e)}
      />

      {withNotifications ? <NotificationButton /> : undefined}
      {policyButtonVisibility && <UIIconButton
        iconLeft={IconLock}
        data-testid={"header-rights-btn"}
        onClick={() => onAccessRights()}
      />}
      <UIIconButton
        iconLeft={IconBook}
        onClick={() => onFolderChangesLog()}
        data-testid={"header-logs-btn"}
      />
    </>;
  };

  const toggleMobileMenu = () => {
    setOpenMobileMenu(!openMobileMenu);
  };

  return (
    <>
      {!search.isOpen && (
        <div className="bucket-control__items">
          <UIButton
            iconLeft={IconPanelLeft}
            onClick={() => toggleShowSideBar(true)}
            view="ghost"
            customVariant="gray"
            className="button-md"
          />
          {currentSize === DeviceSize.MD || currentSize === DeviceSize.SM ? (
            <>
              <UIButton
                iconLeft={IconHamburger}
                onClick={() => toggleMobileMenu()}
                view="ghost"
                customVariant="gray"
                className="button-md"
              />
              <Modal
                isOpen={openMobileMenu}
                onEsc={() => setOpenMobileMenu(false)}
                position="top"
                hasOverlay={false}
                className="modal-ui mobil-menu"
              >
                <button
                  className="ui-modal__close"
                  onClick={() => setOpenMobileMenu(false)}
                >
                  <IconClose view="primary" size="s" />
                </button>
                {allDefBtn()}
              </Modal>
            </>
          ) : (
            <>{allDefBtn()}</>
          )}
        </div>
      )}
      <div className="bucket-control__items mod-flex-grow">
        <SearchPanel />
        <LanguageSelect />
        <SettingsMenu />
      </div>
    </>
  );
};