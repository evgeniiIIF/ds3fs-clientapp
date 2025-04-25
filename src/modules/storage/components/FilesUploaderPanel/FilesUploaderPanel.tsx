import { UploadFile, UploadFileState } from "@storage/models";
import { uploadFileService } from "@storage/services";
import { useObservable } from "@share/hooks";
import { UIButton, UIIconButton, UISidebar } from "@UIKit";
import { Text } from "@consta/uikit/Text";
import { FC, useEffect, useState } from "react";
import { IconTrash } from "@consta/icons/IconTrash";
import { IconClose } from "@consta/icons/IconClose";
import { useTranslation } from "react-i18next";
import { UploadFileInfo } from "./UploadFileInfo/UploadFileInfo";
import "./FilesUploaderPanel.scss";

export interface IFilesUploaderPanelProps {
  uploads: UploadFile[];
}

export const FilesUploaderPanel: FC<IFilesUploaderPanelProps> = ({
  uploads
}) => {
  const [confirmFile, setConfirmFile] = useState<UploadFile | null>(null);

  useEffect(() => {
    const items = uploads.filter(t => t.state === UploadFileState.WaitingConfirmation);
    setConfirmFile(items.length ? items[0] : null);
  }, [uploads]);

  const showUploadingPanel = useObservable<boolean>(
    uploadFileService.showUploadingPanel
  );

  const handleCloseClick = () => {
    uploadFileService.setUploadingPanelState(false);
  };

  const handleClean = (uploadFile: UploadFile | null = null) => {
    if (uploadFile) {
      uploadFileService.removeUpload(uploadFile);
    } else {
      uploadFileService.removeFinished();
    }
  };

  const handleAbort = (id: string) => {
    uploadFileService.abortDownload(id);
  };

  const handleRetry = (id: string) => {
    uploadFileService.retryFileUpload(id);
  };

  const confirmFileUpload = (file: UploadFile) => {
    uploadFileService.retryFileUpload(file.id, true);
  }

  const cancelFileUpload = (file: UploadFile) => {
    uploadFileService.removeUpload(file);
  }  

  const { t } = useTranslation();

  return (
    <UISidebar
      isOpen={showUploadingPanel}
      size="m"
      hasOverlay={false}
      onClose={handleCloseClick}
    >
      <div className="file-uploader-panel">
        <div className={`file-uploader-panel__top ${confirmFile ? "duplicate-error" : ""}`}>
          <div className="file-uploader-panel__title">
            <Text view="secondary" size="l">
              {t("headers.loadingFiles")}
            </Text>
          </div>
          <div className="file-uploader-panel__clean-all">
            <UIIconButton
              onClick={() => handleClean()}
              title={t("iconButtons.clearAll")}
              iconLeft={IconTrash}
            />
          </div>
        </div>
        {confirmFile && <div className="file-uploader-panel__duplicate">
          <span className="file-uploader-panel__duplicate__file">{confirmFile.name}</span>
          <span className="file-uploader-panel__duplicate__text">{t("texts.fileDuplicateError")}</span>
          <div className="file-uploader-panel__duplicate__container">
            <UIButton
              view="clear"
              size="xs"
              onClick={() => confirmFileUpload(confirmFile)}
              label={t("buttons.replace")}
            />
            <UIButton
              view="clear"
              size="xs"
              onClick={() => cancelFileUpload(confirmFile)}
              label={t("buttons.notUpload")} 
            />
          </div>
        </div>}
        <ul className="file-uploader-panel__list">
          {uploads.map((t) => {
            return (
              <li className="file-uploader-panel__item" key={`${t.id}${t.prefix}${t.bucketName}`}>
                <UploadFileInfo uploadFile={t}
                  onClean={() => handleClean(t)}
                  onAbort={() => handleAbort(t.id)}
                  onRetry={() => handleRetry(t.id)}
                />
              </li>
            );
          })}
        </ul>
        {uploads.length === 0 && (
          <Text view="primary" size="s">{t("texts.noDownloadInfo")}</Text>
        )}
        <button
          className="file-uploader-panel__close"
          onClick={handleCloseClick}
        >
          <IconClose view="primary" size="s" />
        </button>
      </div>
    </UISidebar>
  );
};
