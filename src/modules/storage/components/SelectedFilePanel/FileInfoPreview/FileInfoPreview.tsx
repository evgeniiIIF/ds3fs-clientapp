import { IconClose } from "@consta/icons/IconClose";
import { FileActionsControl } from "@storage/components";
import { BucketFileInfo } from "@storage/models";
import { PreviewProviderFactory } from "@storage/providers/PreviewProviderFactory";
import { FileViewer, UILoader, UIText, FileErrorViewer } from "@UIKit";
import { Dispatch, FC, SetStateAction, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getFileSizeDisplayFormat } from "@storage/helper/ui.helper";
import "./FileInfoPreview.scss";
import { DocViewerModel } from "@storage/models/docViewer.model";
import { StorageModalService } from "@storage/services/modals/storageModal.service";
import { UplaodFileOptionsEnum } from "@storage/services";
import { ObjectsInfoList } from "@storage/components/ObjectsInfoList/ObjectsInfoList";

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
  const [error, setError] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const mimeType = PreviewProviderFactory.getEffectiveMimeType(fileInfo.contentType, fileInfo.extension);

  const handleClose = () => {
    setViewMode(false);
  };

  const handleGetPreviewUrl = useCallback(async () => {
    const provider = PreviewProviderFactory.getProvider(fileInfo.contentType, fileInfo.extension);
    if (provider) {
      setLoading(true);
      const previewUrl = await provider.getPreviewUrl(fileInfo);
      if (previewUrl.status === 200) {
        setPreviewUrl(previewUrl.url);
      } else {
        setError(previewUrl.status);
      }
      setLoading(false);
    }
  }, [fileInfo]);

  useEffect(() => {
    handleGetPreviewUrl();
  }, [handleGetPreviewUrl]);

  const showDocFullscreenDialog = async (
    previewUrl: string,
    fileInfo: BucketFileInfo,
    mimeType: string,
    docViewerModel: DocViewerModel,
    content: string | undefined,
    setContent: Dispatch<SetStateAction<string | undefined>>
  ) => {
    await StorageModalService.showDocFullscreenDialog(
      previewUrl,
      fileInfo,
      mimeType,
      docViewerModel,
      content,
      setContent
    );
  };

  const showSaveConflictDialog = async (handleSave: (option: UplaodFileOptionsEnum) => Promise<void>) => {
    await StorageModalService.showSaveConflictDialog(handleSave);
  };

  const showUnsavedChangesDialog = async (handleSave: (option: UplaodFileOptionsEnum) => Promise<void>): Promise<boolean> => {
    const { needCancel } = await StorageModalService.showUnsavedChangesDialog(handleSave);
    return needCancel;
  };

  const { t } = useTranslation();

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
      <ObjectsInfoList
        items={[
          { title: t("headers.format"), value: mimeType },
          { title: t("headers.size"), value: getFileSizeDisplayFormat(fileInfo.size) },
        ]}
        row={true}
      />
      <div className="file-info-preview__view">
        {error
          ? <FileErrorViewer errorCode={error} />
          : loading ? (
            <div className="file-info-preview__view-loader">
              <UILoader />
            </div>
          ) : (
            <FileViewer
              previewUrl={previewUrl}
              fileInfo={fileInfo}
              showDocFullscreenDialog={showDocFullscreenDialog}
              showSaveConflictDialog={showSaveConflictDialog}
              showUnsavedChangesDialog={showUnsavedChangesDialog}
            />
          )}
      </div>
      <button className="file-info-preview__close" onClick={handleClose}>
        <IconClose view="primary" size="s" />
      </button>
    </div>
  );
};
