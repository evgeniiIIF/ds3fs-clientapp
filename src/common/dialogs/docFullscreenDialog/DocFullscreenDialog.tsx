import { FC } from "react"
import { DocViewer } from "../../../UIKit/UIFileViewer/DocViewer/DocViewer";
import "./DocFullscreenDialog.scss"
import { IDocFullscreenDialogProps } from "../dialogTypes"

export const DocFullscreenDialog: FC<IDocFullscreenDialogProps> = ({ previewUrl, mimeType, fileInfo, resolve }) => {
  return (
    <div className="doc-fullscreen-dialog">
      <DocViewer  previewUrl={previewUrl} mimeType={mimeType} fileInfo={fileInfo} closeFullscreen={resolve}/>
    </div>
  )
}