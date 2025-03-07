import "./DocViewer.scss";
import React from "react";
import { PDFViewer } from "../PDFViewer/PDFViewer";
import { TextViewer } from "../TextViewer/TextViewer";
import { DialogsService } from "../../../common/dialogs/dialogs.service";

interface DocViewerProps {
  previewUrl: string;
  mimeType: string;
  closeFullscreen?: () => void;
}

export const DocViewer: React.FC<DocViewerProps> = ({ previewUrl, mimeType, closeFullscreen }) => {

  const openFullscreen = () => {
    DialogsService.showDocFullscreenDialog(previewUrl, mimeType);
  };

  const renderView = () => {
    switch (mimeType) {
      case "application/pdf":
        return (
          <PDFViewer
            previewUrl={previewUrl}
            openFullscreen={openFullscreen}
            closeFullscreen={closeFullscreen}
          />
        )
      case "text/plain":
        return (
          <TextViewer 
            previewUrl={previewUrl}
            openFullscreen={openFullscreen}
            closeFullscreen={closeFullscreen}
          />
        )
    }
  };

  return (
    <div className="doc-viewer">
      {renderView()}
    </div>
  )
};