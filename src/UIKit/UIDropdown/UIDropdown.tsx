import { IconUpload } from "@consta/icons/IconUpload";
import { ContextMenu, ContextMenuProps } from "@consta/uikit/ContextMenu";
import { UIButton } from "@UIKit";
import { t } from "i18next";
import { FC, useEffect, useRef, useState } from "react";

type UIDropdownType = {
  disabled?: boolean;
} & Omit<ContextMenuProps, "position">;

const UIDropdown: FC<UIDropdownType> = ({ items, disabled = false }) => {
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
        label={t("buttons.upload")}
        iconLeft={IconUpload}
        onClick={() => setIsOpen(!isOpen)}
        customVariant="green"
        view="primary"
        disabled={disabled}
      />
      <ContextMenu
        isOpen={isOpen}
        items={items}
        getItemLabel={(item) => item.label}
        getItemRightIcon={(item) => item.rightIcon}
        anchorRef={uploadButtonRef}
      />
    </>
  );
};

export { UIDropdown };