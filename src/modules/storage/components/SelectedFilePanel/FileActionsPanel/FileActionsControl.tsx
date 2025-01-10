import { BucketFileInfo } from "@modules/models";
import { downloadService, fileVersionService, objectsExplorerService } from "@modules/services";
import { UIButton } from "@UIKit";
import { Dispatch, FC, SetStateAction } from "react";
import { IconDownload } from "@consta/icons/IconDownload";
import { IconTrash } from "@consta/icons/IconTrash";
import { IconEye } from "@consta/icons/IconEye";
import { IconTree } from "@consta/icons/IconTree";
import "./FileActionsControl.scss";
import { useTranslation } from "react-i18next";
import { useObservable } from "@share/hooks";

export interface IFileActionsControlProps {
  fileInfo: BucketFileInfo;
  viewMode: boolean;
  enableViewMode?: () => void;
  setIsOpenDeleteModal: Dispatch<SetStateAction<boolean>>;
}

export const FileActionsControl: FC<IFileActionsControlProps> = ({
  fileInfo,
  enableViewMode,
  viewMode,
  setIsOpenDeleteModal,
}) => {

  const isLoadingDownloadFile = useObservable<boolean>(downloadService.isLoadingDownloadFile);
  const handleDownloadClick = async () => {
    await downloadService.downloadFile(fileInfo.bucket, fileInfo.fullName);
  };
  const handleFileVersion = () => {
    fileVersionService.handelSetSelectedFileVersion({bucketName: fileInfo.bucket, fileName: fileInfo.fullName})
    objectsExplorerService.clearSingleFileSelection();
  }

  const { t } = useTranslation();

  return (
    <ul
      className={`file-actions-control ${viewMode ? "file-actions-control--view-mode" : ""}`}
    >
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
      <li className="file-actions-control__item">
        {viewMode && (
          <UIButton
            label={t("buttons.delete")}
            onClick={() => setIsOpenDeleteModal(true)}
            iconLeft={IconTrash}
            customVariant="gray"
            width="full"
          />
        )}
        {!viewMode && enableViewMode && (
          <UIButton
            label={t("buttons.view")}
            onClick={() => enableViewMode()}
            iconLeft={IconEye}
            customVariant="gray"
            width="full"
          />
        )}
      </li>
      {fileInfo.versionId && (
        <li className="file-actions-control__item">
          <UIButton
            label={t("buttons.showVersions")}
            onClick={() => handleFileVersion()}
            iconLeft={IconTree}
            customVariant="gray"
            width="full"
          />
        </li>
      )}
    </ul>
  );
};
