import { BucketFileInfo } from "@storage/models";
import { UnknownFileTypeViewer, ImageViewer } from "@UIKit";
import * as React from "react";
import { VideoViewer } from "./VideoViewer/VideoViewer";
import "./UIFileViewer.scss";
import { DocViewer } from "./DocViewer/DocViewer";

interface FileViewerProps {
  fileInfo: BucketFileInfo;
  previewUrl: string | null;
  openFullScreen: (previewUrl: string, mimeType: string, fileInfo: BucketFileInfo) => void
}
export const FileViewer: React.FC<FileViewerProps> = ({
  fileInfo,
  previewUrl,
  openFullScreen,
}) => {
  const mimeType = fileInfo.metadata["Content-Type"];

  if (!previewUrl) {
    return <UnknownFileTypeViewer fileInfo={fileInfo} />;
  }

  switch (mimeType) {
    case "application/pdf":
    case "text/plain":
      return <DocViewer previewUrl={previewUrl} mimeType={mimeType} fileInfo={fileInfo} openFullscreen={openFullScreen} />;
    case "image/jpeg":
    case "image/png":
    case "image/gif":
    case "image/webp":
      return <ImageViewer previewUrl={previewUrl} />;
    // TODO сделать для Word && Excel
    // case 'application/msword':
    // case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    //   return <WordViewer file={file} />;
    // case 'application/vnd.ms-excel':
    // case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
    //   return <ExcelViewer file={file} />;
    case "video/mp4":
      return <VideoViewer fileInfo={fileInfo} />;
    default:
      return <UnknownFileTypeViewer fileInfo={fileInfo} />;
  }
};
