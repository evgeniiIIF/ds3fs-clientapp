import { IconComponent } from "@consta/icons/Icon";
import { Text } from "@consta/uikit/Text";
import { UploadFile, UploadFileState } from "@storage/models";
import { FC, useCallback, useEffect, useRef, useState } from "react";
import { IconClose } from "@consta/icons/IconClose";
import { Tooltip } from "@consta/uikit/Tooltip";
import { IconRevert } from "@consta/icons/IconRevert";
import { t } from "i18next";
import { ProgressBar } from "./ProgressBar/ProgressBar";
import "./UploadFileInfo.scss";

export interface IUploadFileInfoProps {
  uploadFile: UploadFile;
  onClean(): void;
  onAbort(): void;
  onRetry(): void;
}

interface UploadInfoItem {
  lineClassName: string;
  text: string;
  icon: IconComponent;
  handler: () => void;
}

export const UploadFileInfo: FC<IUploadFileInfoProps> = ({
  uploadFile,
  onClean,
  onAbort,
  onRetry
}) => {
  const [progress, setProgress] = useState<number>(0);
  const [uploadInfoItem, setUploadInfoItem] = useState<UploadInfoItem | null>(null);

  const [isTooltipOpen, setIsTooltipOpen] = useState<boolean>(false);
  const anchorRef = useRef<HTMLDivElement>(null);  

  const tooltipInterval = useRef<NodeJS.Timeout | undefined>(undefined);

  const getUploadStateObject = useCallback((fileState: UploadFileState) => {
    switch (fileState) {
      case UploadFileState.Progress:
        return {
          lineClassName: "loading-line",
          text: t("headers.loading"),
          icon: IconClose,
          handler: onAbort,
        };
      case UploadFileState.Success:
        return {
          lineClassName: "success-line",
          text: t("headers.loaded"),
          icon: IconClose,
          handler: onClean,
        };
      case UploadFileState.Error:
        return {
          lineClassName: "error-line",
          text: t("headers.error"),
          icon: IconRevert,
          handler: onRetry,
        };
      case UploadFileState.Cancel:
        return {
          lineClassName: "error-line",
          text: t("headers.canceled"),
          icon: IconClose,
          handler: onClean,
        };
      case UploadFileState.WaitingConfirmation:
        return {
          lineClassName: "confirm-line",
          text: "Файл существует, подтвердите загрузку",
          icon: IconClose,
          handler: onClean,
        };
      default:
        return {
          lineClassName: "prepare-line",
          text: t("headers.pending"),
          icon: IconClose,
          handler: onAbort,
        };
    }
  }, [onAbort, onClean, onRetry]);

  useEffect(() => {
    setUploadInfoItem(getUploadStateObject(uploadFile.state));

    return () => {
      clearInterval(tooltipInterval.current);
      tooltipInterval.current = undefined;
    };
  }, [uploadFile.state, getUploadStateObject]);

  useEffect(() => {
    let value = 0;
    switch (uploadFile.state) {
      case UploadFileState.Error:
      case UploadFileState.Success:
      case UploadFileState.Cancel:
      case UploadFileState.WaitingConfirmation:
        value = 100;
        break;
      default:
        value = uploadFile.percents;
    }
    setProgress(value);
  }, [uploadFile]);

  const getIconElement = (icon: IconComponent | undefined): IconComponent | undefined => {
    return icon;
  };
  
  const startShowTooltip = () => {    
    tooltipInterval.current = setTimeout(() => {
      setIsTooltipOpen(true);
    }, 1500);
  };

  const stopShowTooltip = () => {
    setIsTooltipOpen(false);
    clearInterval(tooltipInterval.current);
    tooltipInterval.current = undefined;
  };

  const Icon = getIconElement(uploadInfoItem?.icon);

  return (
    <div className="upload-file-info">
      <div className="upload-file-info__top">
        <div className="upload-file-info__caption">
          <Tooltip
            placeholder
            onPointerEnterCapture={undefined}
            onPointerLeaveCapture={undefined}
            direction="downCenter"
            spareDirection="downStartLeft"
            isOpen={isTooltipOpen}
            size='m'
            anchorRef={anchorRef}
          >
            <div>
              <Text size="xs" view="primary">{uploadFile.prefix}{uploadFile.name}</Text>
              <Text size="xs" view="primary" weight="bold" style={{ paddingTop: "8px" }}>{uploadFile.bucketName}</Text>
            </div>
          </Tooltip>
          <Text
            style={{ cursor: "default" }}
            ref={anchorRef}
            view="secondary"
            size="s"
            onMouseOver={() => startShowTooltip()}
            onMouseLeave={() => stopShowTooltip()}
          >
            {uploadFile.name}
          </Text>
        </div>
        {uploadInfoItem && (
          <div className="upload-file-info__button-div">
            <button className="upload-file-info__button" onClick={() => {uploadInfoItem.handler();}}>
              {Icon && <Icon size="s" />}
            </button>
          </div>
        )}
      </div>
      {uploadInfoItem && (
        <div className="upload-file-info__progress">
          <ProgressBar text={uploadInfoItem.text} lineClassName={uploadInfoItem.lineClassName} progress={progress} />
        </div>
      )}
    </div>
  );
};
