import "./DocViewer.scss";
import React from "react";
import { BucketFileInfo } from "@storage/models";
import { PDFViewer } from "../PDFViewer/PDFViewer";
import { TextViewer } from "../TextViewer/TextViewer";
import { DialogsService } from "../../../common/dialogs/dialogs.service";

interface DocViewerProps {
  previewUrl: string;
  mimeType: string;
  fileInfo: BucketFileInfo;
  closeFullscreen?: () => void;
}

export const DocViewer: React.FC<DocViewerProps> = ({ previewUrl, mimeType, fileInfo, closeFullscreen }) => {

  const openFullscreen = () => {
    DialogsService.showDocFullscreenDialog(previewUrl, mimeType, fileInfo);
  };

  const renderView = () => {
    switch (mimeType) {
      case "application/pdf":
        return (
          <PDFViewer
            previewUrl={previewUrl}
            fileInfo={fileInfo}
            openFullscreen={openFullscreen}
            closeFullscreen={closeFullscreen}
          />
        )
      case "text/plain":
        return (
          <TextViewer 
            previewUrl={previewUrl}
            fileInfo={fileInfo}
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