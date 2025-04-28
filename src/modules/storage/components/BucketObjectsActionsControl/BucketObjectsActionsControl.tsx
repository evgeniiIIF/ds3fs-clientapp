import React, { FC, useEffect, useRef, useState } from "react";
import { UIButton } from "@UIKit";
import { IconRevert } from "@consta/icons/IconRevert";
import { IconTrash } from "@consta/icons/IconTrash";
import { IconUpload } from "@consta/icons/IconUpload";
import { IconAdd } from "@consta/icons/IconAdd";
import { useObservable } from "@share/hooks";
import {
  exploreStateService,
  NavigationState,
} from "@storage/states/exploreState.service";
import { DeviceSize, StateType } from "@storage/states/model";
import { SearchObjectModel } from "@storage/services/search.service";
import { useUserActions } from "@storage/hooks/useUserActions";
import { useTranslation } from "react-i18next";
import { SearchPanel } from "./components/SearchPanel/SearchPanel";
import { FilesUploadButton } from "./components/FilesUploadButton";
import { SettingsMenu } from "../SettingsMenu/SettingsMenu";
import "./BucketObjectsActionsControl.scss";
import { IconPanelLeft } from "@consta/icons/IconPanelLeft";
import { Modal } from "@consta/uikit/Modal";
import { IconClose } from "@consta/icons/IconClose";
import { IconHamburger } from "@consta/icons/IconHamburger";

export interface IBucketObjectsActionsControlProps {
  selectedBucketObjectsCount: number;
  toggleSearch: () => void;
  onSearch: (searchObject: SearchObjectModel) => void;
  onRefresh: () => void;
  onDelete: () => void;
  onCreateFolder: () => void;
  uploadFiles: (files: FileList) => void;
  toggleShowSideBar: (value: boolean) => void;
  currentSize: string;
}

export const BucketObjectsActionsControl: FC<
  IBucketObjectsActionsControlProps
> = ({
  selectedBucketObjectsCount,
  toggleSearch,
  onSearch,
  onRefresh,
  onDelete,
  onCreateFolder,
  uploadFiles,
  toggleShowSideBar,
  currentSize,
}) => {
  const currentState = useObservable<NavigationState>(
    exploreStateService.currentState
  );
  useEffect(() => {
    setIsSearchPanelOpen(currentState.hasStateType(StateType.Search));
    const isExploreInvisible =
      currentState.hasStateType(StateType.FileView) &&
      currentState.hasStateParam("FileVerisons");
    setCreateDisabled(isExploreInvisible);
    setUploadDisabled(isExploreInvisible);
  }, [currentState]);

  const [refreshDisabled, setRefreshDisabled] = useState<boolean>(false);
  const [createDisabled, setCreateDisabled] = useState<boolean>(false);
  const [uploadDisabled, setUploadDisabled] = useState<boolean>(false);
  const [isSearchPanelOpen, setIsSearchPanelOpen] = useState<boolean>(false);
  const [openMobileMenu, setOpenMobileMenu] = useState<boolean>(false);

  const [deleteButtonVisibility, setDeleteButtonVisibility] =
    useState<boolean>(false);
  const [createFolderButtonVisibility, setCreateFolderButtonVisibility] =
    useState<boolean>(false);
  const [uploadButtonVisibility, setUploadButtonVisibility] =
    useState<boolean>(false);

  const { t } = useTranslation();

  const uploadRef = useRef<HTMLInputElement | null>(null);

  const userActions = useUserActions();
  useEffect(() => {
    setCreateFolderButtonVisibility(userActions?.create ?? false);
    setDeleteButtonVisibility(userActions?.delete ?? false);
    setUploadButtonVisibility(userActions?.upload ?? false);
  }, [userActions]);

  const uploadFile = () => {
    if (uploadRef.current) {
      uploadRef.current.value = "";
      uploadRef.current.click();
    }
  };

  const uploadFilesHandler = () => {
    const files = uploadRef?.current?.files;
    if (files) {
      uploadFiles(files);
    }
  };

  const toggleSearchHandle = () => {
    setIsSearchPanelOpen(!isSearchPanelOpen);
    toggleSearch();
  };
  const allDefBtn = () => {
    return (
      <>
        {
          <UIButton
            label={`${t("buttons.delete")} ${deleteButtonVisibility && selectedBucketObjectsCount ? ` (${selectedBucketObjectsCount})` : ""}`}
            iconLeft={IconTrash}
            onClick={() => onDelete()}
            disabled={!selectedBucketObjectsCount || !deleteButtonVisibility}
            customVariant="gray"
          />
        }
        <UIButton
          label={t("buttons.update")}
          iconLeft={IconRevert}
          onClick={() => onRefresh()}
          view="ghost"
          customVariant="gray"
          disabled={refreshDisabled}
        />
        {createFolderButtonVisibility && (
          <UIButton
            label={t("buttons.createFolder")}
            iconLeft={IconAdd}
            onClick={() => onCreateFolder()}
            view="ghost"
            customVariant="gray"
            disabled={createDisabled}
          />
        )}
        {uploadButtonVisibility && (
          <UIButton
            label={t("buttons.uploadFile")}
            iconLeft={IconUpload}
            onClick={() => uploadFile()}
            customVariant="green"
            view="primary"
            disabled={uploadDisabled}
          />
        )}
        <input
          hidden
          type="file"
          multiple
          ref={uploadRef}
          onChange={() => uploadFilesHandler()}
        />
        <FilesUploadButton />
      </>
    );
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
        </div>
      )}
      <div className="bucket-control__items mod-flex-grow">
        <SearchPanel
          showSearch={isSearchPanelOpen}
          toggleSearch={toggleSearchHandle}
          onSearch={onSearch}
        />
        <SettingsMenu />
      </div>
    </>
  );
};
