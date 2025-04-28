import { FC } from "react";
import { IconLoading } from "@consta/icons/IconLoading";
import "./LoadingLine.scss";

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
