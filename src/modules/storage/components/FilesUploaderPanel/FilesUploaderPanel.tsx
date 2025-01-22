import { UploadFile } from "@storage/models";
import { uploadFileService } from "@storage/services";
import { useObservable } from "@share/hooks";
import { primaryTextProps, secondaryH3TextProps } from "@share/textProps";
import { UIIconButton, UISidebar, UIText } from "@UIKit";
import { FC } from "react";
import { IconTrash } from "@consta/icons/IconTrash";
import { IconClose } from "@consta/icons/IconClose";
import { useTranslation } from "react-i18next";
import { UploadFileInfo } from "./UploadFileInfo/UploadFileInfo";
import "./FilesUploaderPanel.scss";

export interface IFilesUploaderPanelProps {
  uploads: UploadFile[];
}

export const FilesUploaderPanel: FC<IFilesUploaderPanelProps> = ({
  uploads,
}) => {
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

  const { t } = useTranslation();

  return (
    <UISidebar
      isOpen={showUploadingPanel}
      size="m"
      hasOverlay={false}
      onClose={handleCloseClick}
    >
      <div className="file-uploader-panel">
        <div className="file-uploader-panel__top">
          <div className="file-uploader-panel__title">
            <UIText {...secondaryH3TextProps}>
              {t("headers.loadingFiles")}
            </UIText>
          </div>
          <div className="file-uploader-panel__clean-all">
            <UIIconButton
              onClick={() => handleClean()}
              title={t("iconButtons.clearAll")}
              iconLeft={IconTrash}
            />
          </div>
        </div>
        <ul className="file-uploader-panel__list">
          {uploads.map((t) => {
            return (
              <li className="file-uploader-panel__item" key={t.id}>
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
          <UIText {...primaryTextProps}>{t("texts.noDownloadInfo")}</UIText>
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
