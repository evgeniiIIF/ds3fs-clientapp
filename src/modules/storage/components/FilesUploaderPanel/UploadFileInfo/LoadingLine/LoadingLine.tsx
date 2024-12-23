import { FC } from "react";
import "./LoadingLine.scss";
import { IconLoading } from "@consta/icons/IconLoading";

interface LoadingLineProps {
  progress: number;
}

export const LoadingLine: FC<LoadingLineProps> = ({ progress }) => {
  return (
    <div className="loading-line" style={{ width: `${progress}%` }}>
      <div className="loading-line__item loading-line--first">
        <IconLoading />
      </div>
      <div className="loading-line__item loading-line--second">
        <IconLoading />
      </div>
    </div>
  );
};
