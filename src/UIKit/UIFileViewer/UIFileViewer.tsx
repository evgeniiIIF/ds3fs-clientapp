import { Dispatch, FC, SetStateAction, useState } from "react";
import { BucketFileInfo } from "@storage/models";
import { UnknownFileTypeViewer, ImageViewer, PDFViewer } from "@UIKit";
import { DocViewerModel } from "@storage/models/docViewer.model";
import { UplaodFileOptionsEnum } from "@storage/services";
import { FilePreviewType, PreviewProviderFactory } from "@storage/providers/PreviewProviderFactory";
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

export const FileViewer: FC<FileViewerProps> = ({
  fileInfo,
  previewUrl,
  showDocFullscreenDialog,
  showSaveConflictDialog,
  showUnsavedChangesDialog
}) => {
  const previewType = PreviewProviderFactory.getPreviewType(fileInfo.contentType, fileInfo.extension);
  const mimeType = PreviewProviderFactory.getEffectiveMimeType(fileInfo.contentType, fileInfo.extension);

  const [docViewerModel] = useState<DocViewerModel>(new DocViewerModel());
  const [content, setContent] = useState<string | undefined>(undefined);

  if (!previewUrl || !previewType) {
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

  switch (previewType) {
    case FilePreviewType.Pdf:
      return (
        <PDFViewer
          previewUrl={previewUrl}
          openFullscreen={openFullscreen}
          docViewerModel={docViewerModel}
        />
      );
    case FilePreviewType.Text:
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
    case FilePreviewType.Image:
      return <ImageViewer previewUrl={previewUrl} />;
    case FilePreviewType.Video:
      return <VideoViewer fileInfo={fileInfo} />;
    default:
      return <UnknownFileTypeViewer fileInfo={fileInfo} />;
  }
};
