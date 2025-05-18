import { IconClose } from "@consta/icons/IconClose";
import { FileActionsControl } from "@storage/components";
import { BucketFileInfo } from "@storage/models";
import { PreviewProviderFactory } from "@storage/providers/PreviewProviderFactory";
import { FileViewer, UILoader, UIText } from "@UIKit";
import { Dispatch, FC, SetStateAction, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getFileSizeDisplayFormat } from "@storage/helper/ui.helper";
import "./FileInfoPreview.scss";
import { StorageDialogService } from "@storage/services/dialogs/storageDialogs.service";

export interface FileInfoPreviewProps {
  fileInfo: BucketFileInfo;
  onClose(): void;
  viewMode: boolean;
  setViewMode: Dispatch<SetStateAction<boolean>>;
  onFileDelete(): void;
  openEditTagsDialog(): void;
}

export const FileInfoPreview: FC<FileInfoPreviewProps> = ({
  fileInfo,
  viewMode,
  setViewMode,
  onFileDelete,
  openEditTagsDialog,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const mimeType = fileInfo.metadata["Content-Type"];
  
  const handleClose = () => {
    setViewMode(false);
  };

  const handleGetPreviewUrl = useCallback(async () => {
    const provider = PreviewProviderFactory.getProvider(fileInfo.metadata["Content-Type"]);

    if (provider) {
      setLoading(true);
      const url = await provider.getPreviewUrl(fileInfo);
      setPreviewUrl(url);
      setLoading(false);
    }
  }, [fileInfo]);

  useEffect(() => {
    handleGetPreviewUrl();
  }, [handleGetPreviewUrl]);

  const { t } = useTranslation();

  const handleOpenFullscreen = (previewUrl: string, mimeType: string, fileInfo: BucketFileInfo) => {
    StorageDialogService.showDocFullscreenDialog(previewUrl, mimeType, fileInfo);
  };

  return (
    <div className="file-info-preview">
      <h3 className="file-info-preview__title">
        <UIText view="secondary" size="l" weight="regular">{fileInfo.name}</UIText>
      </h3>
      <div className="file-info-preview__actions">
        <FileActionsControl
          fileInfo={fileInfo}
          onFileDelete={onFileDelete}
          viewMode={viewMode}
          openEditTagsDialog={openEditTagsDialog}
        ></FileActionsControl>
      </div>
      <ul className="file-info-preview__info" style={{ display: "flex", flexDirection: "row" }}>
        <li className="file-info-preview__item">
          <div className="file-info-preview__item-name">
            <UIText view="primary" size="xs">{t("headers.format")}</UIText>
          </div>
          <div className="file-info-preview__item-value" title={mimeType}>
            <UIText view="secondary" size="s" lineHeight="m">{mimeType}</UIText>
          </div>
        </li>
        <li className="file-info-control__item">
          <div className="file-info-control__item-name">
            <UIText view="primary" size="xs">{t("headers.size")}</UIText>
          </div>
          <div className="file-info-control__item-value">
            <UIText view="secondary" size="s" lineHeight="m">
              {getFileSizeDisplayFormat(fileInfo.size)}
            </UIText>
          </div>
        </li>
      </ul>
      <div className="file-info-preview__view">
        {loading ? (
          <div className="file-info-preview__view-loader">
            <UILoader />
          </div>
        ) : (
          <FileViewer previewUrl={previewUrl} fileInfo={fileInfo} openFullScreen={handleOpenFullscreen} />
        )}
      </div>
      <button className="file-info-preview__close" onClick={handleClose}>
        <IconClose view="primary" size="s" />
      </button>
    </div>
  );
};
