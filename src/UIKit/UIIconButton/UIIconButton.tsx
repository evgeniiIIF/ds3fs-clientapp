import { Button, Props } from "@consta/uikit/Button";
import { FC } from "react";
import { IconComponent } from "@consta/icons/Icon";

interface UIIconButtonProps extends Props {
  customVariant?: "gray" | "green";
  iconLeft: IconComponent;
}

export const UIIconButton: FC<UIIconButtonProps> = ({
  iconLeft,
  customVariant = "gray",
  form = "round",
  size = "s",
  ...props
}) => {
  return (
    <Button
      className="ui-icon-button"
      form={form}
      size={size}
      onlyIcon={true}
      iconLeft={iconLeft}
      view={`${customVariant === "gray" ? "ghost" : "primary"}`}
      {...props}
    />
  );
};
