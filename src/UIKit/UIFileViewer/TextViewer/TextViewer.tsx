import React, {  useEffect, useState } from "react";
import { UILoader } from "@UIKit";
import { mediaProxyService } from "@storage/services/mediaProxy.service";
import { BucketFileInfo } from "@storage/models";
import { ViewerActionPanel } from "../ViewerActionPanel/ViewerActionPanel";
import "./TextViewer.scss";

interface TextViewerProps {
  previewUrl: string;
  fileInfo: BucketFileInfo;
  openFullscreen: () => void;
  closeFullscreen?: () => void;
}

export const TextViewer: React.FC<TextViewerProps> = ({
  previewUrl,
  fileInfo,
  openFullscreen,
  closeFullscreen,
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [textContent, setTextContent] = useState("");
  const [loadError, setLoadError] = useState<boolean>(false);
  const [scale, setScale] = useState<number>(1);
  
  useEffect(() => {
    setLoading(true);
    (async () => {
      await mediaProxyService.getTextContent(previewUrl)
        .then((data) => {
          setTextContent(data);
          setLoading(false);
        })
        .catch(() => {
          setLoadError(true);
          setLoading(false);
        });
    })()
  }, [previewUrl]);

  return (
    <>
      <ViewerActionPanel 
        setScale={setScale}
        scale={scale}
        openFullscreen={openFullscreen}
        closeFullscreen={closeFullscreen}
        loading={loading}
        loadError={loadError}
        fileName={fileInfo.name}
      />
    <div className="text-viewer">
      {loading && (
        <div className="text-viewer__loader">
          <UILoader />
        </div>
      )}
      {!loading && (loadError ? (
        <div className="text-viewer__error">При загрузке файла произошла ошибка</div>
      ) : (
        <pre className="text-viewer__text" style={{ width: `calc(100% * ${scale})`, transform: `scale(${scale})` }}>{textContent}</pre>
      ))}  
    </div>
    </>
  );
};