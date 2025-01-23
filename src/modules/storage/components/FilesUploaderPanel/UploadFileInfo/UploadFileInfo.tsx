import { IconComponent } from "@consta/icons/Icon";
import { UploadFile, UploadFileState } from "@storage/models";
import { secondaryTextProps } from "@share/textProps";
import { UIText } from "@UIKit";
import { FC, useEffect, useState } from "react";
import { IconClose } from "@consta/icons/IconClose";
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

  const uploadInfoItems: { [key in UploadFileState]: UploadInfoItem } = {
    [UploadFileState.Progress]: {
      lineClassName: "loading-line",
      text: t("headers.loading"),
      icon: IconClose,
      handler: onAbort,
    },
    [UploadFileState.Prepare]: {
      lineClassName: "prepare-line",
      text: t("headers.pending"),
      icon: IconClose,
      handler: onAbort,
    },
    [UploadFileState.Success]: {
      lineClassName: "success-line",
      text: t("headers.loaded"),
      icon: IconClose,
      handler: onClean,
    },
    [UploadFileState.Error]: {
      lineClassName: "error-line",
      text: t("headers.error"),
      icon: IconRevert,
      handler: onRetry,
    },
    [UploadFileState.Cancel]: {
      lineClassName: "error-line",
      text: t("headers.canceled"),
      icon: IconClose,
      handler: onClean,
    },
  };

  useEffect(() => {
    switch (uploadFile.state) {
      case UploadFileState.Error:
        setUploadInfoItem(uploadInfoItems[UploadFileState.Error]);
        break;
      case UploadFileState.Success:
        setUploadInfoItem(uploadInfoItems[UploadFileState.Success]);
        break;
      case UploadFileState.Progress:
        setUploadInfoItem(uploadInfoItems[UploadFileState.Progress]);
        break;
      case UploadFileState.Cancel:
        setUploadInfoItem(uploadInfoItems[UploadFileState.Cancel]);
        break;
      default:
        setUploadInfoItem(uploadInfoItems[UploadFileState.Prepare]);
    }
  }, [uploadFile.state]);

  useEffect(() => {
    let value = 0;
    switch (uploadFile.state) {
      case UploadFileState.Error:
      case UploadFileState.Success:
      case UploadFileState.Cancel:
        value = 100;
        break;
      default:
        value = uploadFile.percents;
    }
    setProgress(value);
  }, [uploadFile]);

  const getIconElement = (icon: IconComponent | undefined): IconComponent | undefined => {
    return icon;
  }

  const Icon = getIconElement(uploadInfoItem?.icon);

  return (
    <div className="upload-file-info">
      <div className="upload-file-info__top">
        <div className="upload-file-info__caption">
          <UIText {...secondaryTextProps}>{uploadFile.name}</UIText>
        </div>
        {uploadInfoItem && (
          <div className="upload-file-info__button-div">
            <button className="upload-file-info__button" onClick={() => {uploadInfoItem.handler()}}>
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
