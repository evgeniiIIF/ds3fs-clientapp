import { Loader } from "@consta/uikit/Loader";
import { FC } from "react";

interface UILoaderProps {
  size?: "s" | "m" | "xs";
}
export const UILoader: FC<UILoaderProps> = ({ ...props }) => {
  return <Loader {...props} />;
};
