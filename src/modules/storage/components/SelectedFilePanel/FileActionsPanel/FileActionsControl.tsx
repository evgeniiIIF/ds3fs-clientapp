import { FC, useEffect, useMemo, useState } from "react";
import { BucketFileInfo } from "@storage/models";
import { downloadService, objectsExplorerService } from "@storage/services";
import { UIButton } from "@UIKit";
import { IconDownload } from "@consta/icons/IconDownload";
import { IconTrash } from "@consta/icons/IconTrash";
import { IconEye } from "@consta/icons/IconEye";
import { IconTree } from "@consta/icons/IconTree";
import { IconPriceLabel } from "@consta/icons/IconPriceLabel";
import { useTranslation } from "react-i18next";
import { useObservable } from "@share/hooks";
import { runControlAction } from "@storage/states/exploreState.service";
import { ControlAction } from "@storage/states/model";
import { useUserActions } from "@storage/hooks/useUserActions";
import "./FileActionsControl.scss";
import { editFileService } from "@nativeApp/services/editFile.service";
import { checkShowEditButton } from "./FileActionsControl.utils";

export interface IFileActionsControlProps {
  fileInfo: BucketFileInfo;
  viewMode: boolean;
  enableViewMode?: () => void;
  onFileDelete(): void;
  openEditTagsDialog: () => void;
}

export const FileActionsControl: FC<IFileActionsControlProps> = ({
  fileInfo,
  enableViewMode,
  viewMode,
  onFileDelete,
  openEditTagsDialog,
}) => {

  const [deleteButtonVisibility, setDeleteButtonVisibility] = useState<boolean>(false);
  const [tagsButtonVisibility, setTagsButtonVisibility] = useState<boolean>(false);

  const userActions = useUserActions();
  useEffect(() => {
    setDeleteButtonVisibility(userActions?.delete ?? false);
    setTagsButtonVisibility(userActions?.tags ?? false);
  }, [userActions]);

  const isLoadingDownloadFile = useObservable<boolean>(downloadService.isLoadingDownloadFile);
  const handleDownloadClick = async () => {
    await downloadService.downloadFile(fileInfo.bucket, fileInfo.name, fileInfo.fullName);
  };
  const showFileVersionModal = useObservable<boolean>(objectsExplorerService.showFileVersionModal);

  const handleFileVersionClick = () => {
    if (!showFileVersionModal) {
      runControlAction(ControlAction.ShowFileVersions);
    }
    objectsExplorerService.getFileVersion(fileInfo);
  };

  const { t } = useTranslation();

  const [isLoadingEditFile, setIsLoadingEditFile] = useState<boolean>(false);
  const handleEditFile = async () => {
    setIsLoadingEditFile(true);
    await editFileService.openFile(fileInfo.bucket, fileInfo.name, fileInfo.fullName);
    setIsLoadingEditFile(false);
  };

  const isVisibleEditButton = useMemo<boolean>(() => {
    const mimeType = fileInfo.metadata["Content-Type"];
    return checkShowEditButton(mimeType);
  }, [fileInfo]);

  return (
    <ul className={`file-actions-control ${viewMode ? "file-actions-control--view-mode" : ""}`}>
      <li className="file-actions-control__item">
        <UIButton
          label={t("buttons.download")}
          onClick={() => handleDownloadClick()}
          loading={isLoadingDownloadFile}
          iconLeft={IconDownload}
          customVariant="green"
          width="full"
        />
      </li>
      {deleteButtonVisibility && <li className="file-actions-control__item">
        <UIButton
          label={t("buttons.delete")}
          onClick={() => onFileDelete()}
          iconLeft={IconTrash}
          customVariant="gray"
          width="full"
        />
      </li>}
      {!viewMode && enableViewMode && (
        <UIButton
          label={t("buttons.view")}
          onClick={() => enableViewMode()}
          iconLeft={IconEye}
          customVariant="gray"
          width="full"
        />
      )}
      {fileInfo.versionId && (
        <li className="file-actions-control__item">
          <UIButton
            label={t("buttons.showVersions")}
            onClick={() => handleFileVersionClick()}
            iconLeft={IconTree}
            customVariant="gray"
            width="full"
          />
        </li>
      )}
      {tagsButtonVisibility && <li className="file-actions-control__item">
        <UIButton
          label={t("buttons.tags")}
          onClick={openEditTagsDialog}
          iconLeft={IconPriceLabel}
          customVariant="gray"
          width="full"
        />
      </li>}
      {isVisibleEditButton && <li className="file-actions-control__item">
        <UIButton
          label="Редактировать"
          onClick={() => handleEditFile()}
          // iconLeft={IconPriceLabel}
          loading={isLoadingEditFile}
          customVariant="gray"
          width="full"
        />
      </li>}
    </ul>
  );
};
