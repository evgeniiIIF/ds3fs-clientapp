import { UILoader } from "@UIKit";
import "./globalLoader.scss";

export const GlobalLoader = () => {
  return (
    <div className="global-loader">
      <UILoader />
    </div>
  );
};