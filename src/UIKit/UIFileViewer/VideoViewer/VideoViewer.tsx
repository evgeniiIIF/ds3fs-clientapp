import { keyCloakService } from "@core/auth";
import { BucketFileInfo } from "@storage/models/bucketObject.model";
import { mediaProxyService } from "@storage/services/mediaProxy.service";
import { FC, useEffect, useRef } from "react";

interface VideoViewerProps {
  fileInfo: BucketFileInfo;
}
export const VideoViewer: FC<VideoViewerProps> = ({
  fileInfo
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const startRef = useRef<HTMLDivElement>(null);
  const videoUrl = mediaProxyService.createVideoUrl(fileInfo.bucket, fileInfo.fullName, fileInfo.versionId);

  useEffect(() => {
    if (videoRef?.current) {
      const video = videoRef?.current;
      video.onloadedmetadata = () => {
        const height = video.videoHeight;
        const width = video.videoWidth;
        if (width > height) {
          video.style.width = "100%";
          video.style.height = "unset";
        } else {
          video.style.height = "100%";
          video.style.width = "unset";
        }
      }
    }
  }, [videoRef])

  const getHeader = (): { header: string; value: string } => {
    return {
      header: "Authorization",
      value: `Bearer ${keyCloakService.token}`,
    };
  }

  const click = () => {
    const xhr = new XMLHttpRequest();
    xhr.responseType = "blob";
    xhr.open("GET", videoUrl, true);
    const authHeader = getHeader();
    xhr.setRequestHeader(authHeader.header, authHeader.value);
    xhr.send();

    if (videoRef?.current) {
      videoRef.current.src = xhr.responseURL;
    }

    xhr.onload = () => {
      if (xhr.status == 200) {
        if (videoRef?.current) {
          const url = URL.createObjectURL(xhr.response);
          videoRef.current.src = url;

          videoRef.current.load();
          videoRef.current.play().then(() => {
            //        
          }).catch(() => {
            //
          });          
        }
      }
    };

    if (startRef?.current) {
      startRef.current.style.display = "none";
    }
  }

  return (
    <>
      <div style={{
        width: "100%", height: "100%", background: "whitesmoke", padding: "1rem", position: "relative",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center"
      }}>
        <video playsInline preload="none" id="video-element" style={{ width: "100%" }} ref={videoRef} controls>
          {/* <source src={videoUrl} type="video/mp4"></source> */}
          <source type="video/mp4"></source>
        </video>
        <div style={{
          position: "absolute",
          top: "0",
          left: "0",
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          zIndex: "100",
          background: "rgba(0, 0, 0, 0.5)",          
        }} ref={startRef}>
          <button onClick={() => click()} style={{ padding: "10px", borderRadius: "20px" }}>Запустить</button>
        </div>
      </div>
    </>
  );
};
