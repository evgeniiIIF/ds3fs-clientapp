import { UILoader } from "@UIKit";
import { FC } from "react";
import "./PageLoader.scss";

export const PageLoader: FC = () => {
  return (
    <div className="spinner-container">
      <UILoader />
      <span className="spinner-loading-info">Инициализация приложения...</span>
      <span className="spinner-loading-error"></span>
    </div>
  );
};
