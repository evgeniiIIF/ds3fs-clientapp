import { Dispatch, FC, SetStateAction, useState } from "react";
import { BucketFileInfo } from "@storage/models";
import { UnknownFileTypeViewer, ImageViewer, PDFViewer } from "@UIKit";
import { DocViewerModel } from "@storage/models/docViewer.model";
import { UplaodFileOptionsEnum } from "@storage/services";
import { getFileTypeByExtension } from "@share/helpers/fileType.helper";
import { VideoViewer } from "./VideoViewer/VideoViewer";
import "./UIFileViewer.scss";
import { TextViewer } from "./TextViewer/TextViewer";

interface FileViewerProps {
  fileInfo: BucketFileInfo;
  previewUrl: string | null;
  showDocFullscreenDialog: (
    previewUrl: string,
    fileInfo: BucketFileInfo,
    mimeType: string,
    docViewerModel: DocViewerModel,
    content: string | undefined,
    setContent: Dispatch<SetStateAction<string | undefined>>
  ) => Promise<void>;
  showSaveConflictDialog: (handleSave: (option: UplaodFileOptionsEnum) => Promise<void>) => Promise<void>;
  showUnsavedChangesDialog: (handleSave: (option: UplaodFileOptionsEnum) => Promise<void>) => Promise<boolean>;
}

const GENERIC_BINARY_MIME_TYPE = "application/octet-stream";

export const FileViewer: FC<FileViewerProps> = ({
  fileInfo,
  previewUrl,
  showDocFullscreenDialog,
  showSaveConflictDialog,
  showUnsavedChangesDialog
}) => {
  const mimeType = fileInfo.contentType === GENERIC_BINARY_MIME_TYPE 
    ? getFileTypeByExtension(fileInfo.extension)
    : fileInfo.contentType;

  const [docViewerModel] = useState<DocViewerModel>(new DocViewerModel());
  const [content, setContent] = useState<string | undefined>(undefined);

  if (!previewUrl) {
    return <UnknownFileTypeViewer fileInfo={fileInfo} />;
  }

  const openFullscreen = async () => {
    await showDocFullscreenDialog(
      previewUrl,
      fileInfo,
      mimeType,
      docViewerModel,
      content,
      setContent
    );
  };

  switch (mimeType) {
    case "application/pdf":
      return (
        <PDFViewer
          previewUrl={previewUrl}
          openFullscreen={openFullscreen}
          docViewerModel={docViewerModel}
        />
      );
    case "text/plain":
      return (
        <TextViewer
          previewUrl={previewUrl}
          fileInfo={fileInfo}
          showSaveConflictDialog={showSaveConflictDialog}
          showUnsavedChangesDialog={showUnsavedChangesDialog}
          openFullscreen={openFullscreen}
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
