import { IconClose } from "@consta/icons/IconClose";
import { FileActionsControl } from "@storage/components";
import { BucketFileInfo } from "@storage/models";
import { PreviewProviderFactory } from "@storage/providers/PreviewProviderFactory";
import {
  secondaryH3TextProps,
  secondaryTextProps,
  smallTextProps,
} from "@share/textProps";
import { FileViewer, UILoader, UIText } from "@UIKit";
import { Dispatch, FC, SetStateAction, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import "./FileInfoPreview.scss";
import { getFileSizeDisplayFormat } from "@storage/helper/ui.helper";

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

  const handleGetPreviewUrl = async () => {
    const provider = PreviewProviderFactory.getProvider(fileInfo.metadata["Content-Type"]);

    if (provider) {
      setLoading(true);
      const url = await provider.getPreviewUrl(fileInfo);
      setPreviewUrl(url);
      setLoading(false);
    }
  };

  useEffect(() => {
    handleGetPreviewUrl();
  }, [fileInfo]);

  const { t } = useTranslation();

  return (
    <div className="file-info-preview">
      <h3 className="file-info-preview__title">
        <UIText {...secondaryH3TextProps}>{fileInfo.name}</UIText>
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
            <UIText {...smallTextProps}>{t("headers.format")}</UIText>
          </div>
          <div className="file-info-preview__item-value" title={mimeType}>
            <UIText {...secondaryTextProps}>{mimeType}</UIText>
          </div>
        </li>
        <li className="file-info-control__item">
          <div className="file-info-control__item-name">
            <UIText {...smallTextProps}>{t("headers.size")}</UIText>
          </div>
          <div className="file-info-control__item-value">
            <UIText {...secondaryTextProps}>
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
          <FileViewer previewUrl={previewUrl} fileInfo={fileInfo} />
        )}
      </div>
      <button className="file-info-preview__close" onClick={handleClose}>
        <IconClose view="primary" size="s" />
      </button>
    </div>
  );
};
