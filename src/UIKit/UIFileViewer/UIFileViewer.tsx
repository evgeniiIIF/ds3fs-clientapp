import { FC, useState } from "react";
import { BucketFileInfo } from "@storage/models";
import { UnknownFileTypeViewer, ImageViewer, PDFViewer } from "@UIKit";
import { DocViewerModel } from "@storage/models/docViewer.model";
import { VideoViewer } from "./VideoViewer/VideoViewer";
import "./UIFileViewer.scss";
import { TextViewer } from "./TextViewer/TextViewer";

interface FileViewerProps {
  fileInfo: BucketFileInfo;
  previewUrl: string | null;
}
export const FileViewer: FC<FileViewerProps> = ({
  fileInfo,
  previewUrl,
}) => {
  const mimeType = fileInfo.metadata["Content-Type"];

  const [docViewerModel] = useState<DocViewerModel>(new DocViewerModel());
  const [content, setContent] = useState<string | undefined>(undefined);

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
          docViewerModel={docViewerModel}
          content={content}
          setContent={setContent}
        />
      );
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
