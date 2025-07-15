import { FC } from "react";
import { IconComponent } from "@consta/icons/Icon";
import { Button } from "@consta/uikit/Button";
import "./UIMenuButton.scss";

interface UIMenuItemProps {
  label: string;
  icon: IconComponent;
  onClick: () => void;
  className?: string
}
  
export const UIMenuButton: FC<UIMenuItemProps> = ({ label, icon, className = "", onClick }) => {
  return (
    <Button
      className={`ui-menu-button ${className}`}
      label={label}
      view="clear"
      size="s"
      iconSize="s"
      iconLeft={icon}
      onClick={onClick}
    />
  );
};