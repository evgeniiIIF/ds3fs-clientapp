import { FC } from "react";
// import { DocViewer } from "UIKit/UIFileViewer/DocViewer/DocViewer"
import "./DocFullscreenDialog.scss";
import { IDocFullscreenDialogProps } from "../../storageDialogTypes";
import { DocViewer } from "../../../../../../UIKit/UIFileViewer/DocViewer/DocViewer";
import { StorageDialogService } from "../../storageDialogs.service";

export const DocFullscreenDialog: FC<IDocFullscreenDialogProps> = ({ previewUrl, mimeType, fileInfo, resolve }) => {
  return (
    <div className="doc-fullscreen-dialog">
      <DocViewer  previewUrl={previewUrl} mimeType={mimeType} fileInfo={fileInfo} closeFullscreen={resolve} openFullscreen={StorageDialogService.showDocFullscreenDialog}/>
    </div>
  );
};