import { FC } from "react";
import "./DocFullscreenDialog.scss";
import { PDFViewer, TextViewer } from "@UIKit";
import { UplaodFileOptionsEnum } from "@storage/services/uploadFileProxy.service";
import { IDocFullscreenDialogProps } from "../../storageDialogTypes";
import { StorageDialogService } from "../../storageDialogs.service";

export const DocFullscreenDialog: FC<IDocFullscreenDialogProps> = ({
  previewUrl,
  fileInfo,
  mimeType,
  docViewerModel,
  content,
  setContent,
  resolve,
}) => {
  const handleCloseTextViewer = () => {
    resolve();
  };

 const openFullscreen = async () => {
    await StorageDialogService.showDocFullscreenDialog(
      previewUrl,
      fileInfo,
      mimeType,
      docViewerModel,
      content,
      setContent
    );
  };

  const showSaveConflictDialog = async (handleSave: (option: UplaodFileOptionsEnum) => Promise<void>) => {
    await StorageDialogService.showSaveConflictDialog(handleSave);
  };

  const showUnsavedChangesDialog = async (handleSave: (option: UplaodFileOptionsEnum) => Promise<void>): Promise<boolean> => {
    const { needCancel } = await StorageDialogService.showUnsavedChangesDialog(handleSave);
    return needCancel;
  };

  const renderView = () => {
    switch (mimeType) {
      case "application/pdf":
        return (
          <PDFViewer
            previewUrl={previewUrl}
            openFullscreen={openFullscreen}
            closeFullscreen={resolve}
            docViewerModel={docViewerModel}
          />
        );
      case "text/plain":
        return (
          <TextViewer
            previewUrl={previewUrl}
            fileInfo={fileInfo}
            openFullscreen={openFullscreen}
            closeFullscreen={handleCloseTextViewer}
            showSaveConflictDialog={showSaveConflictDialog}
            showUnsavedChangesDialog={showUnsavedChangesDialog}
            docViewerModel={docViewerModel}
            content={content}
            setContent={setContent}
          />
        );
    }
  };

  return (
    <div className="doc-fullscreen-dialog">
      {renderView()}
    </div>
  );
};