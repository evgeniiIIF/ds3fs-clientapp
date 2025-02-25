import { Button, Props } from "@consta/uikit/Button";
import { FC } from "react";
import "./UIButton.scss";

interface UIButtonProps extends Props {
  customVariant?: "gray" | "green";
  className?: string;
}

export const UIButton: FC<UIButtonProps> = ({
  customVariant = "gray",
  form = "round",
  size = "s",
  className= "",
  ...props
}) => {
  return (
    <Button
      className={`ui-button ${className}`}
      form={form}
      size={size}
      view={`${customVariant === "gray" ? "ghost" : "primary"}`}
      {...props}
    />
  );
};
