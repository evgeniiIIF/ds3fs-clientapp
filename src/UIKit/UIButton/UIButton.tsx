import { Button, Props } from "@consta/uikit/Button";
import { FC, RefObject } from "react";
import "./UIButton.scss";

export interface UIButtonProps extends Props {
  customVariant?: "gray" | "green";
  className?: string;
  innerRef?: RefObject<HTMLButtonElement>;
}

export const UIButton: FC<UIButtonProps> = ({
  customVariant = "gray",
  form = "round",
  size = "s",
  className= "",
  innerRef = undefined,
  ...props
}) => {
  return (
    <Button
      ref={innerRef}
      className={`ui-button ${className}`}
      form={form}
      size={size}
      view={`${customVariant === "gray" ? "ghost" : "primary"}`}
      {...props}
    />
  );
};
