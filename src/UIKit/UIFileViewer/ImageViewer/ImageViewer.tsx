import { IconExpand } from "@consta/icons/IconExpand";
import * as React from "react";
import "./ImageViewer.scss";

interface ImageViewerProps {
  previewUrl: string;
}

interface FullScreenElement extends HTMLElement {
  mozRequestFullScreen?: () => Promise<void>;
  webkitRequestFullscreen?: () => Promise<void>;
  msRequestFullscreen?: () => Promise<void>;
}

interface DocumentWithFullScreen extends Document {
  mozCancelFullScreen?: () => Promise<void>;
  webkitExitFullscreen?: () => Promise<void>;
  msExitFullscreen?: () => Promise<void>;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({ previewUrl }) => {
  const imageRef = React.useRef<HTMLImageElement>(null);

  const toggleFullScreen = () => {
    const imageElement = imageRef.current as FullScreenElement | null;
    const doc = document as DocumentWithFullScreen;

    if (!imageElement) return;

    if (!document.fullscreenElement) {
      if (imageElement.requestFullscreen) {
        imageElement.requestFullscreen();
      } else if (imageElement.mozRequestFullScreen) {
        // Firefox
        imageElement.mozRequestFullScreen();
      } else if (imageElement.webkitRequestFullscreen) {
        // Chrome, Safari and Opera
        imageElement.webkitRequestFullscreen();
      } else if (imageElement.msRequestFullscreen) {
        // IE/Edge
        imageElement.msRequestFullscreen();
      }
    } else {
      if (doc.exitFullscreen) {
        doc.exitFullscreen();
      } else if (doc.mozCancelFullScreen) {
        // Firefox
        doc.mozCancelFullScreen();
      } else if (doc.webkitExitFullscreen) {
        // Chrome, Safari and Opera
        doc.webkitExitFullscreen();
      } else if (doc.msExitFullscreen) {
        // IE/Edge
        doc.msExitFullscreen();
      }
    }
  };

  return (
    <div className="image-viewer">
      <div className="image-viewer__image">
        <img ref={imageRef} src={previewUrl} alt="" />
        <div className="image-viewer__panel">
          <button className="image-viewer__button">
            <IconExpand view="ghost" onClick={toggleFullScreen} />
          </button>
        </div>
      </div>
    </div>
  );
};
