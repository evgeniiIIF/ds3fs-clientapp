import { BucketFileInfo } from "@modules/models";
import { fileVersionService, storageService } from "@modules/services";
import { UIButton } from "@UIKit";
import { Dispatch, FC, SetStateAction, useState } from "react";
import { IconDownload } from "@consta/icons/IconDownload";
import { IconTrash } from "@consta/icons/IconTrash";
import { IconEye } from "@consta/icons/IconEye";
import { IconTree } from "@consta/icons/IconTree";
import "./FileActionsControl.scss";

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
  const useFileHandle = false;
  const [isLoadingDownloadFile, setIsLoadingDownloadFile] =
    useState<boolean>(false);

  const getSaveFilePicker = async (): Promise<
    FileSystemFileHandle | undefined
  > => {
    if (window.showSaveFilePicker) {
      const fileName = fileInfo.name;
      const opts = {
        suggestedName: fileName,
      };
      return await window.showSaveFilePicker(opts);
    } else {
      return undefined;
    }
  };

  const getFileHandle = async () => {
    if (!useFileHandle) {
      return undefined;
    }
    let fileHandle: FileSystemFileHandle | undefined = undefined;
    try {
      fileHandle = await getSaveFilePicker();
    } catch {
      /* empty */
    }
    return fileHandle;
  };

  const handleDownloadClick = async () => {
    setIsLoadingDownloadFile(true);
    const fileHandle = await getFileHandle();
    const response = await storageService.downloadFile(
      fileInfo.bucket,
      fileInfo.fullName
    );
    const blob = await response.blob();
    if (fileHandle && fileHandle.createWritable) {
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
    } else {
      if (!blob) return;
      createDownloadElement(blob, fileInfo.fullName);
    }
    setIsLoadingDownloadFile(false);
  };
  const handleFileVersion = () => {
    fileVersionService.handelSetSelectedFileVersion({bucketName: fileInfo.bucket, fileName: fileInfo.fullName})
  }

  const createDownloadElement = (blob: Blob | undefined, fileName: string) => {
    if (!blob) return;
    const downloadedFile = blob;
    const a = document.createElement("a");
    a.setAttribute("style", "display: none;");
    document.body.appendChild(a);
    a.download = fileName;
    a.href = URL.createObjectURL(downloadedFile);
    a.target = "_blank";
    a.click();
    document.body.removeChild(a);
  };

  return (
    <ul
      className={`file-actions-control ${viewMode ? "file-actions-control--view-mode" : ""}`}
    >
      <li className="file-actions-control__item">
        <UIButton
          label="Скачать"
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
            label="Удалить"
            onClick={() => setIsOpenDeleteModal(true)}
            iconLeft={IconTrash}
            customVariant="gray"
            width="full"
          />
        )}
        {!viewMode && enableViewMode && (
          <UIButton
            label="Просмотр"
            onClick={() => enableViewMode()}
            iconLeft={IconEye}
            customVariant="gray"
            width="full"
          />
        )}
      </li>
      <li className="file-actions-control__item">
        <UIButton
          label=" Показать версии"
          onClick={() => handleFileVersion()}
          iconLeft={IconTree}
          customVariant="gray"
          width="full"
        />
      </li>
    </ul>
  );
};
