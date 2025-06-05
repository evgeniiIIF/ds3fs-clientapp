import React, { ChangeEvent, FC, useEffect, useRef, useState } from "react";
import { globalService } from "@storage/services/globalService";
import { UIButton, UIDropdown, UIIconButton } from "@UIKit";
import { IconRevert } from "@consta/icons/IconRevert";
import { IconTrash } from "@consta/icons/IconTrash";
import { IconAdd } from "@consta/icons/IconAdd";
import { IconLock } from "@consta/icons/IconLock";
import { IconPanelLeft } from "@consta/icons/IconPanelLeft";
import { IconClose } from "@consta/icons/IconClose";
import { IconHamburger } from "@consta/icons/IconHamburger";
import { IconDocFilled } from "@consta/icons/IconDocFilled";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { IconUpload } from "@consta/icons/IconUpload";
import { Modal } from "@consta/uikit/Modal";
import { useObservable } from "@share/hooks";
import { exploreStateService, NavigationState } from "@storage/states/exploreState.service";
import { DeviceSize, StateType } from "@storage/states/model";
import { SearchObjectModel } from "@storage/services/search.service";
import { useUserActions } from "@storage/hooks/useUserActions";
import { useTranslation } from "react-i18next";
import { uploadFileService } from "@storage/services";
import { SearchPanel } from "./components/SearchPanel/SearchPanel";
import { FilesUploadButton } from "./components/FilesUploadButton";
import { LanguageSelect } from "../LanguageSelect/LanguageSelect";
import { SettingsMenu } from "../SettingsMenu/SettingsMenu";
import "./BucketObjectsActionsControl.scss";
import { PermissionModal } from "@common/dialogs/PermissionModal/PermissionModal";
import { BucketTreeFolder } from "@storage/models";

export interface IBucketObjectsActionsControlProps {
  selectedBucketObjectsCount: number;
  toggleSearch: () => void;
  onSearch: (searchObject: SearchObjectModel) => void;
  onRefresh: () => void;
  onDelete: () => void;
  onCreateFolder: () => void;
  uploadFiles: (files: FileList) => void;
  toggleShowSideBar: (value: boolean) => void;
  selectedFolder: BucketTreeFolder | null
}

export const BucketObjectsActionsControl: FC<IBucketObjectsActionsControlProps> = ({
  selectedBucketObjectsCount,
  toggleSearch,
  onSearch,
  onRefresh,
  onDelete,
  onCreateFolder,
  uploadFiles,
  toggleShowSideBar,
  selectedFolder
}) => {
  const currentState = useObservable<NavigationState>(exploreStateService.currentState);
  useEffect(() => {
    setIsSearchPanelOpen(currentState.hasStateType(StateType.Search));
    const isExploreInvisible = currentState.hasStateType(StateType.FileView) && currentState.hasStateParam("FileVerisons");
    setCreateDisabled(isExploreInvisible);
    setUploadDisabled(isExploreInvisible);
  }, [currentState]);

  const currentSize = useObservable<DeviceSize>(globalService.deviceSize);

  const [createDisabled, setCreateDisabled] = useState<boolean>(false);
  const [uploadDisabled, setUploadDisabled] = useState<boolean>(false);
  const [isSearchPanelOpen, setIsSearchPanelOpen] = useState<boolean>(false);
  const [openMobileMenu, setOpenMobileMenu] = useState<boolean>(false);
  const [isOpenPermissionModal, setIsOpenPermissionModal] = useState<boolean>(false);


  const [deleteButtonVisibility, setDeleteButtonVisibility] = useState<boolean>(false);
  const [createFolderButtonVisibility, setCreateFolderButtonVisibility] = useState<boolean>(false);
  const [uploadButtonVisibility, setUploadButtonVisibility] = useState<boolean>(false);

  const { t } = useTranslation();

  const uploadFilesRef = useRef<HTMLInputElement | null>(null);
  const uploadDirRef = useRef<HTMLInputElement | null>(null);

  const userActions = useUserActions();

  useEffect(() => {
    setCreateFolderButtonVisibility(userActions?.create ?? false);
    setDeleteButtonVisibility(userActions?.delete ?? false);
    setUploadButtonVisibility(userActions?.upload ?? false);
  }, [userActions]);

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

  const toggleSearchHandle = () => {
    setIsSearchPanelOpen(!isSearchPanelOpen);
    toggleSearch();
  };

  const allDefBtn = () => {
    return <>
      {<UIButton
        label={`${t("buttons.delete")} ${deleteButtonVisibility && selectedBucketObjectsCount ? ` (${selectedBucketObjectsCount})` : ""}`}
        iconLeft={IconTrash}
        onClick={() => onDelete()}
        disabled={!selectedBucketObjectsCount || !deleteButtonVisibility}
        customVariant="gray"
      />}

      <UIButton
        label={t("buttons.update")}
        iconLeft={IconRevert}
        onClick={() => onRefresh()}
        view="ghost"
      />

      {createFolderButtonVisibility && <UIButton
        label={t("buttons.createFolder")}
        iconLeft={IconAdd}
        onClick={() => onCreateFolder()}
        view="ghost"
        disabled={createDisabled}
      />}

      {uploadButtonVisibility &&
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
                label: t("buttons.uploadFile"),
                rightIcon: IconDocFilled,
                onClick: uploadFile
              },
              {
                label: t("buttons.uploadDir"),
                rightIcon: IconFolderClosed,
                onClick: uploadDir
              },
            ],
            getItemLabel: (item) => item.label,
            getItemRightIcon: (item) => item.rightIcon,
          }}
        />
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

      <FilesUploadButton />
    </>;
  };

  const toggleMobileMenu = () => {
    setOpenMobileMenu(!openMobileMenu);
  };

  return (
    <>
      {!isSearchPanelOpen && (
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
          <UIIconButton
            iconLeft={IconLock}
            onClick={() => setIsOpenPermissionModal(true)}
          />
          <PermissionModal
            isOpen={isOpenPermissionModal}
            selectedFolder={selectedFolder}
            onClose={() => setIsOpenPermissionModal(false)}
          />
        </div>
      )}
      <div className="bucket-control__items mod-flex-grow">
        <SearchPanel
          showSearch={isSearchPanelOpen}
          toggleSearch={toggleSearchHandle}
          onSearch={onSearch}
        />
        <LanguageSelect />
        <SettingsMenu />
      </div>
    </>
  );
};