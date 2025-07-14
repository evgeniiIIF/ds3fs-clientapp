import { IconComponent } from "@consta/icons/Icon";
import { Button } from "@consta/uikit/Button";
import { FC } from "react";

interface UIMenuItemProps {
  label: string;
  icon: IconComponent;
  onClick: () => void;
  className?: string
}
  
export const UIMenuButton: FC<UIMenuItemProps> = ({ label, icon, className = "", onClick }) => {
  return (
    <Button
      className={`menu-item ${className}`}
      label={label}
      view="clear"
      size="s"
      iconSize="s"
      iconLeft={icon}
      onClick={onClick}
    />
  );
};