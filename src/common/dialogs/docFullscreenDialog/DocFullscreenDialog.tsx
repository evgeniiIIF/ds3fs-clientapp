import { FC } from "react"
import "./DocFullscreenDialog.scss"
import { PDFViewer, TextViewer } from "@UIKit";
import { IDocFullscreenDialogProps } from "../dialogTypes"

export const DocFullscreenDialog: FC<IDocFullscreenDialogProps> = ({ previewUrl, fileInfo, mimeType, textContent, resolve }) => {
  const handleCloseTextViewer = (text: string) => {
    resolve({ textContent: text })
  }
  const renderView = () => {
    switch (mimeType) {
      case "application/pdf":
        return (
          <PDFViewer
            previewUrl={previewUrl}
            fileInfo={fileInfo}
            mimeType={mimeType}
            closeFullscreen={resolve}
          />
        )
      case "text/plain":
        return (
          <TextViewer 
            previewUrl={previewUrl}
            fileInfo={fileInfo}
            mimeType={mimeType}
            initialTextContent={textContent}
            closeFullscreen={handleCloseTextViewer}
          />
        )
    }
  };

  return (
    <div className="doc-fullscreen-dialog">
      {renderView()}
    </div>
  )
}