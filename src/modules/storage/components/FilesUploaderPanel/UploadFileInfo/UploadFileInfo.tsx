import { IconComponent } from "@consta/icons/Icon";
import { UploadFileInfoButton, ProgressBar } from "@modules/components";
import { UploadFile, UploadFileState } from "@modules/models";
import { secondaryTextProps } from "@share/textProps";
import { UIText } from "@UIKit";
import { FC, useEffect, useState } from "react";
import { IconClose } from "@consta/icons/IconClose";
import { IconRevert } from "@consta/icons/IconRevert";
import "./UploadFileInfo.scss";

export interface IUploadFileInfoProps {
  uploadFile: UploadFile;
  onClean(): void;
  onAbort(): void;
}

export interface UploadInfoItem {
  lineClassName: string;
  text: string;
  icon: FC | IconComponent;
  handler: () => void;
}

export const UploadFileInfo: FC<IUploadFileInfoProps> = ({
  uploadFile,
  onClean,
  onAbort,
}) => {
  const [progress, setProgress] = useState<number>(0);
  const [uploadInfoItem, setUploadInfoItem] = useState<UploadInfoItem | null>(
    null
  );

  const uploadInfoItems: { [key in UploadFileState]: UploadInfoItem } =
    {
      [UploadFileState.Progress]: {
        lineClassName: "loading-line",
        text: "Загружается",
        icon: IconClose,
        handler: onAbort,
      },
      [UploadFileState.Prepare]: {
        lineClassName: "prepare-line",
        text: "Oжидает",
        icon: IconClose,
        handler: onAbort,
      },
      [UploadFileState.Success]: {
        lineClassName: "success-line",
        text: "Загружено",
        icon: IconClose,
        handler: onClean,
      },
      [UploadFileState.Error]: {
        lineClassName: "error-line",
        text: "Ошибка",
        icon: IconRevert,
        handler: onClean,
      },
      [UploadFileState.Cancel]: {
        lineClassName: "error-line",
        text: "Отменено",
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

  return (
    <div className="upload-file-info">
      <div className="upload-file-info__top">
        <div className="upload-file-info__caption">
          <UIText {...secondaryTextProps}>{uploadFile.name}</UIText>
        </div>
        {uploadInfoItem && (
          <div className="upload-file-info__button">
            <UploadFileInfoButton item={uploadInfoItem} />
          </div>
        )}
      </div>
      {uploadInfoItem && (
        <div className="upload-file-info__progress">
          <ProgressBar item={uploadInfoItem} progress={progress} />
        </div>
      )}
    </div>
  );
};
