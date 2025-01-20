import { UploadInfoItem } from "@storage/components";
import { smallTextProps } from "@share/textProps";
import { UIText } from "@UIKit";
import { FC } from "react";
import "./ProgressBar.scss";

interface ProgressBarProps {
  progress: number;
  item: UploadInfoItem;
}

export const ProgressBar: FC<ProgressBarProps> = ({ item, progress }) => {
  return (
    <div className="progress-bar">
      <div className="progress-bar__item">
        {/* eslint-disable-next-line no-undef */}
        <div className="progress-bar__text">
          <UIText {...smallTextProps}>{item.text}</UIText>
        </div>
        <div
          className={`progress-bar__line ${item.lineClassName}`}
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
};
