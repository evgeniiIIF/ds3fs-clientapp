import { Sidebar, SidebarPropSize } from "@consta/uikit/Sidebar";
import { FC, ReactNode } from "react";
import "./UISidebar.scss";

interface UISidebarProps {
  isOpen: boolean;
  children: ReactNode;
  size: SidebarPropSize;
  hasOverlay: boolean;
  onClose: () => void;
}
export const UISidebar: FC<UISidebarProps> = ({
  isOpen,
  onClose,
  children,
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
        <Sidebar.Content className="ui-sidebar__content">
          {children}
        </Sidebar.Content>
      </Sidebar>
    </div>
  );
};
