import { IconClose } from "@consta/icons/IconClose";
import { Modal } from "@consta/uikit/Modal";
import { FC, ReactNode } from "react";
import "./UIModal.scss";

export interface UIModalProps {
  isOpen: boolean;
  children: ReactNode;
  onClose: () => void;
  className?: string;
}

export const UIModal: FC<UIModalProps> = ({ isOpen, onClose, children, className }) => {
  return (
    <div>
      <Modal
        className={`ui-modal ${className && className}`}
        isOpen={isOpen}
        hasOverlay
        onClickOutside={onClose}
        onEsc={onClose}
        width="auto"
      >
        <button className="ui-modal__close" onClick={onClose}>
          <IconClose view="primary" size="s" />
        </button>
        {children}
      </Modal>
    </div>
  );
};
