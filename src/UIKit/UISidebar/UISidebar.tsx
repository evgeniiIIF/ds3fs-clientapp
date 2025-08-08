import { Sidebar, SidebarPropSize } from "@consta/uikit/Sidebar";
import { FC, ReactNode, RefObject, useMemo } from "react";
import "./UISidebar.scss";

interface UISidebarProps {
  isOpen: boolean;
  children: ReactNode;
  size: SidebarPropSize;
  hasOverlay: boolean;
  onClose: () => void;
  className?: string;
  anchorRef?: RefObject<HTMLElement>;
}
export const UISidebar: FC<UISidebarProps> = ({
  isOpen,
  onClose,
  children,
  className,
  anchorRef,
  ...props
}) => {
  const positionParams: object | undefined = useMemo(() => {
    if (!anchorRef?.current) return undefined;

    const rect = anchorRef.current.getBoundingClientRect();
    const offsetTop = rect.top + rect.height + 12;
    const offsetLeftLimit = rect.left + 320;
    const offsetLeft = offsetLeftLimit < window.innerWidth ? rect.left : rect.left - (offsetLeftLimit - window.innerWidth);
    const height = window.innerHeight - offsetTop;

    return {
      position: "absolute",
      top: Math.floor(offsetTop),
      left: Math.floor(offsetLeft),
      height: Math.floor(height),
    };
  }, [anchorRef]);

  return (
    <div className="ui-sidebar">
      <Sidebar
        className="ui-sidebar__container"
        isOpen={isOpen}
        onEsc={onClose}
        onClose={onClose}
        {...props}
        style={positionParams}
      >
        <Sidebar.Content className={`ui-sidebar__content ${className ? className : ""}`} >
          {children}
        </Sidebar.Content>
      </Sidebar>
    </div>
  );
};
