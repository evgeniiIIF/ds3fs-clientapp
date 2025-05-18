import "./DocViewer.scss";
import React from "react";
import { BucketFileInfo } from "@storage/models";
import { PDFViewer } from "../PDFViewer/PDFViewer";
import { TextViewer } from "../TextViewer/TextViewer";

interface DocViewerProps {
  previewUrl: string;
  mimeType: string;
  fileInfo: BucketFileInfo;
  openFullscreen:  (previewUrl: string, mimeType: string, fileInfo: BucketFileInfo) => void
  closeFullscreen?: () => void;
}

export const DocViewer: React.FC<DocViewerProps> = ({ previewUrl, mimeType, fileInfo, openFullscreen, closeFullscreen }) => {

  const handleOpenFullscreen = () => {
    openFullscreen(previewUrl, mimeType, fileInfo);
  };

  const renderView = () => {
    switch (mimeType) {
      case "application/pdf":
        return (
          <PDFViewer
            previewUrl={previewUrl}
            fileInfo={fileInfo}
            openFullscreen={handleOpenFullscreen}
            closeFullscreen={closeFullscreen}
          />
        );
      case "text/plain":
        return (
          <TextViewer 
            previewUrl={previewUrl}
            fileInfo={fileInfo}
            openFullscreen={handleOpenFullscreen}
            closeFullscreen={closeFullscreen}
          />
        );
    }
  };

  return (
    <div className="doc-viewer">
      {renderView()}
    </div>
  );
};