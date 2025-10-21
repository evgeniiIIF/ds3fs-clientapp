/* eslint-disable no-console */
import { BucketFileInfo } from "@storage/models/bucketObject.model";
import { mediaProxyService } from "@storage/services/mediaProxy.service";
import { ChangeEvent, FC, SyntheticEvent, useEffect, useRef, useState, JSX } from "react";
import { IconVolumeUp } from "@consta/icons/IconVolumeUp";
import { IconVolumeDown } from "@consta/icons/IconVolumeDown";
import { IconPlay } from "@consta/icons/IconPlay";
import { IconPause } from "@consta/icons/IconPause";
import { IconArrowNext } from "@consta/icons/IconArrowNext";
import { IconArrowPrevious } from "@consta/icons/IconArrowPrevious";
import { IconExpand } from "@consta/icons/IconExpand";
import { ReactComponent as IconMute } from "@assets/images/volume-mute.svg";
import { Loader } from "@consta/uikit/Loader";
import { keyCloakService } from "../../../auth/keyCloak.service";
import "./VideoViewer.scss";

interface VideoViewerProps {
  fileInfo: BucketFileInfo;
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

export const VideoViewer: FC<VideoViewerProps> = ({
  fileInfo
}) => {
  const defaultAspectRatio = 16 / 9;

  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [isPlay, setIsPlay] = useState<boolean>(true);
  const [isUserActive, setIsUserActive] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [currTime, setCurrTime] = useState<string>("00:00");
  const [currTimePosition, setCurrTimePosition] = useState<string>("1");
  const [duration, setDuration] = useState<string>("00:00");
  const [metaDuration, setMetaDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<number>(defaultAspectRatio);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const vi = videoRef?.current;
  const [minioVideoUrl, setMinioVideoUrl] = useState<string>("");
  const sourceRef = useRef<BucketFileInfo>(fileInfo);

  useEffect(() => {
    keyCloakService.actualizeCookie();

    (async () => {
      const link = await mediaProxyService.getVideoLinkUrl(
        sourceRef.current.bucket,
        sourceRef.current.prefix,
        sourceRef.current.fileVersionId);
      setMinioVideoUrl(link);
    })();

    return () => {
      keyCloakService.clearTokenFromCookie();
    };
  }, []);

  useEffect(() => {
    if (videoRef.current && minioVideoUrl) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {
        // можно обработать, если браузер будет запрещать автозапуск
      });
      handleUserActive();
    }
  }, [minioVideoUrl]);

  const secondsToTime = (time: number) => {
    let h: number = Math.floor(time / 3600);
    let dm: number = time % 3600;
    let m: number | string = Math.floor(dm / 60);
    let ds: number = dm % 60;
    let s: number | string = Math.ceil(ds);
    if (s === 60) {
      s = 0;
      m += 1;
    }
    if (s < 10) {
      s = "0" + s;
    }
    if (m === 60) {
      m = 0;
      h += 1;
    }
    if (m < 10) {
      m = "0" + m;
    }
    let fullTime: string;
    if (h === 0) {
      fullTime = `${m}:${s}`;
    } else {
      fullTime = `${h}:${m}:${s}`;
    }
    return fullTime;
  };
  const timeToPercent = (curr: number , all: number) => {
    return Math.round(curr / all * 100000);
  };

  const handlePausePlay = () => {
    if (vi){
      if (isPlay) {
        vi.pause();
      } else {
        vi.play();
      }
    }
  };
  const handleRewind = (num: number) => {
    if(vi) {
      vi.currentTime = vi.currentTime + num;
    }
  };

  const handleFullscreen = () => {
    const imageElement = wrapRef.current as FullScreenElement | null;
    const doc = document as DocumentWithFullScreen;

    if (!imageElement) return;
    setIsFullscreen(!isFullscreen);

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
  const handleOnError = (e: SyntheticEvent<HTMLVideoElement, Event>) => {
    console.log("error", e);
    setIsLoading(false);
  };
  const handleOnPlayPause = (e: SyntheticEvent<HTMLVideoElement, Event>, state: boolean) => {
    setIsPlay(state);
  };
  const handleOnData = () => {
    if (vi) {
      setDuration(secondsToTime(vi.duration));
      setMetaDuration(vi.duration);
      setIsLoading(false);
      const { videoWidth, videoHeight } = vi;
      if (videoWidth && videoHeight) {
        setAspectRatio(videoWidth / videoHeight);
      }
    }
  };
  const handleOnTimeUpdate = () => {
    if (vi) {
      setCurrTime(secondsToTime(vi.currentTime));
      setCurrTimePosition(timeToPercent(vi.currentTime, metaDuration).toString());
    }
  };
  const handleOnChangeVolume = (e: ChangeEvent<HTMLInputElement>) => {
    const newVolume = Number(e.target.value) / 100;
    setIsMuted(false);
    setVolume(newVolume);
    if (vi) {
      vi.volume = newVolume;
    }
  };
  const handleOnChangeProgress = (e: ChangeEvent<HTMLInputElement>) => {
    setCurrTimePosition(e.target.value);
    if (vi && metaDuration) {
      vi.currentTime = metaDuration / 100000 * Number(e.target.value);
    }
  };

  const handleUserActive = () => {
    const setDown = isUserActive ? true : false;
    setIsUserActive(true);
    const timer = setTimeout(() => {
      setIsUserActive(false);
    }, 5000);
    if (setDown) {
      clearTimeout(timer);
    }

  };

  const toggleMute = (value: boolean) => {
    setIsMuted(value);
    if (vi) {
      vi.volume = value ? 0 : volume;
    }
  };

  const getVolumeIcon = (): JSX.Element => {
    if (isMuted) {
      return <IconMute />;
    }

    return  volume <= 0.5 ? <IconVolumeDown size="s"/> :  <IconVolumeUp size="s"/>;
  };

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const resize = new ResizeObserver(() => {
      const { width: W, height: H } = el.getBoundingClientRect();
      if (!aspectRatio) {
        setBox({ w: 0, h: 0 });
        return;
      }

      const byWidth = W / aspectRatio;
      const byHeight = H * aspectRatio;

      if (byWidth <= H) {
        setBox({ w: W, h: byWidth });
      } else {
        setBox({ w: byHeight, h: H });
      }
    });

    resize.observe(el);
    return () => resize.disconnect();
  }, [aspectRatio]);

  return (
    <div className="video-viewer" ref={wrapRef} onMouseMove={() => handleUserActive()}>
        <div 
          className={`video-viewer__canvas ${isFullscreen ? "fullscreen" : ""} ${isLoading ? "loading" : ""}`}
          style={{
            width: box.w ? `${box.w}px` : 0,
            height: box.h ? `${box.h}px` : 0,
          }}
        >
            <video playsInline preload="none" id="video-element"
              ref={videoRef}
              className="video-viewer__media"
              autoPlay
              onError={(e) => handleOnError(e)}
              onPause={(e) => handleOnPlayPause(e, false)}
              onPlay={(e) => handleOnPlayPause(e, true)}
              onLoadedMetadata={() => handleOnData()}
              onLoadStart={() => setIsLoading(true)}
              onTimeUpdate={() => handleOnTimeUpdate()}
            >
              {minioVideoUrl && <source src={minioVideoUrl} type="video/mp4"></source>}
            </video>
            <div className={`video-viewer__control__wrap ${isUserActive ? "show" : ""}`}>
              <div className="video-viewer__control__progress-bar">
                <span className="video-viewer__control__progress-bar__time">{currTime}</span>
                <div className="video-viewer__control__slider">
                  <input value={currTimePosition} type="range" min="1" step="2" max="100000" onChange={(e) => handleOnChangeProgress(e)}/>
                </div>
                <span className="video-viewer__control__progress-bar__time">{duration}</span>
              </div>
              <div className="video-viewer__control">
                <div className="video-viewer__control__volume">
                  <button className="video-viewer__control__btn" onClick={() => toggleMute(!isMuted)}>
                    {getVolumeIcon()}
                  </button>
                  <div className="video-viewer__control__slider">
                    <input value={isMuted ? 0 : volume * 100} type="range" min="1" step="1" max="100" onChange={(e) => handleOnChangeVolume(e)}/>
                  </div>
                </div>
                <div className="video-viewer__control__general">
                  <button className="video-viewer__control__btn" onClick={() => handleRewind(-10)}>
                    <IconArrowNext size="s"/>
                  </button>
                  <button className="video-viewer__control__btn" onClick={() => handlePausePlay()}>
                    {isPlay ? <IconPause size="s"/> : <IconPlay size="s"/>}

                  </button>
                  <button className="video-viewer__control__btn" onClick={() => handleRewind(10)}>
                    <IconArrowPrevious size="s"/>
                  </button>
                </div>
                <div className="video-viewer__control__fullscreen">
                  <button className="video-viewer__control__btn" onClick={() => handleFullscreen()}>
                    <IconExpand size="s"/>
                  </button>
                </div>
              </div>
            </div>
        </div>
        {isLoading && <Loader />}
    </div>
  );
};
