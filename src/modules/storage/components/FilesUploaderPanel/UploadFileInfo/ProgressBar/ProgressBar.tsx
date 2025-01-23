import { Text } from "@consta/uikit/Text";
import { FC } from "react";
import "./ProgressBar.scss";

interface ProgressBarProps {
  progress: number;
  text: string;
  lineClassName: string;
}

export const ProgressBar: FC<ProgressBarProps> = ({ text, progress, lineClassName }) => {
  return (
    <div className="progress-bar">
      <div className="progress-bar__item">
        <div className="progress-bar__text">
          <Text view="primary" size="xs" weight="regular" lineHeight="m">{text}</Text>
        </div>
        <div
          className={`progress-bar__line ${lineClassName}`}
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
};
