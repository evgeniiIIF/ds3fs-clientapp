import { BucketFileInfo } from "@storage/models";
import { UnknownFileTypeViewer, ImageViewer, PDFViewer } from "@UIKit";
import * as React from "react";
import { VideoViewer } from "./VideoViewer/VideoViewer";
import "./UIFileViewer.scss";
import { TextViewer } from "./TextViewer/TextViewer";

interface FileViewerProps {
  fileInfo: BucketFileInfo;
  previewUrl: string | null;
}
export const FileViewer: React.FC<FileViewerProps> = ({
  fileInfo,
  previewUrl,
}) => {
  const mimeType = fileInfo.metadata["Content-Type"];

  if (!previewUrl) {
    return <UnknownFileTypeViewer fileInfo={fileInfo} />;
  }

  switch (mimeType) {
    case "application/pdf":
      return (
        <PDFViewer
          previewUrl={previewUrl}
          fileInfo={fileInfo}
          mimeType={mimeType}
        />
      )
    case "text/plain":
      return (
        <TextViewer 
          previewUrl={previewUrl}
          fileInfo={fileInfo}
          mimeType={mimeType}
        />
      )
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
      return <VideoViewer fileInfo={fileInfo} />
    default:
      return <UnknownFileTypeViewer fileInfo={fileInfo} />;
  }
};
