import { FC } from "react";
import "./DocFullscreenDialog.scss";
import { PDFViewer, TextViewer } from "@UIKit";
import { IDocFullscreenDialogProps } from "../dialogTypes";

export const DocFullscreenDialog: FC<IDocFullscreenDialogProps> = ({
  previewUrl,
  fileInfo,
  mimeType,
  docViewerModel,
  content,
  setContent,
  resolve,
}) => {
  const handleCloseTextViewer = (text: string) => {
    resolve({ textContent: text });
  };

  const renderView = () => {
    switch (mimeType) {
      case "application/pdf":
        return (
          <PDFViewer
            previewUrl={previewUrl}
            fileInfo={fileInfo}
            mimeType={mimeType}
            closeFullscreen={resolve}
            docViewerModel={docViewerModel}
            content={content}
            setContent={setContent}
          />
        );
      case "text/plain":
        return (
          <TextViewer
            previewUrl={previewUrl}
            fileInfo={fileInfo}
            mimeType={mimeType}
            closeFullscreen={handleCloseTextViewer}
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