import { ContextMenu, ContextMenuProps } from "@consta/uikit/ContextMenu";
import { UIButton, UIButtonProps } from "@UIKit";
import { FC, useEffect, useRef, useState } from "react";

export type UIDropdownType = {
  buttonProps: {
    disabled?: boolean;
  } & Omit<UIButtonProps, "onClick" | "innerRef">,
  contextMenuProps: Omit<ContextMenuProps, "position" | "isOpen" | "anchorRef">
};

const UIDropdown: FC<UIDropdownType> = ({ buttonProps, contextMenuProps }) => {
  const uploadButtonRef = useRef<HTMLButtonElement | null>(null);

  const [isOpen, setIsOpen] = useState<boolean>(false);

  useEffect(() => {
    const clickOutsideHandler = (e: MouseEvent) => {
      if (isOpen && uploadButtonRef.current && !uploadButtonRef.current.contains(e.target as Node)) setIsOpen(false);
    };

    document.addEventListener("click", clickOutsideHandler);

    return () => {
      document.removeEventListener("click", clickOutsideHandler);
    };
  }, [isOpen]);

  return (
    <>
      <UIButton
        innerRef={uploadButtonRef}
        onClick={() => setIsOpen(!isOpen)}
        {...buttonProps}
      />
      <ContextMenu
        isOpen={isOpen}
        anchorRef={uploadButtonRef}
        {...contextMenuProps}
      />
    </>
  );
};

export { UIDropdown };