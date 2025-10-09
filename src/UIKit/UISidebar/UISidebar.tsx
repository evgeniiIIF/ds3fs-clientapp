import { Sidebar, SidebarPropSize } from "@consta/uikit/Sidebar";
import { FC, ReactNode } from "react";
import "./UISidebar.scss";

interface UISidebarProps {
  isOpen: boolean;
  children: ReactNode;
  size: SidebarPropSize;
  hasOverlay: boolean;
  onClose: () => void;
  className?: string;
}
export const UISidebar: FC<UISidebarProps> = ({
  isOpen,
  onClose,
  children,
  className,
  ...props
}) => {

  return (
    <div className="ui-sidebar">
      <Sidebar
        className="ui-sidebar__container"
        isOpen={isOpen}
        onEsc={onClose}
        onClose={onClose}
        {...props}
      >
        <Sidebar.Content className={`ui-sidebar__content ${className ? className : ""}`} >
          {children}
        </Sidebar.Content>
      </Sidebar>
    </div>
  );
};
