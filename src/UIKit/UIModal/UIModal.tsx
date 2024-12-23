import { IconClose } from "@consta/icons/IconClose";
import { Modal } from "@consta/uikit/Modal";
import { FC, ReactNode } from "react";
import "./UIModal.scss";

interface UIModalProps {
  isOpen: boolean;
  children: ReactNode;
  onClose: () => void;
}

export const UIModal: FC<UIModalProps> = ({ isOpen, onClose, children }) => {
  return (
    <div>
      <Modal
        className="ui-modal"
        isOpen={isOpen}
        hasOverlay
        onClickOutside={onClose}
        onEsc={onClose}
      >
        <button className="ui-modal__close" onClick={onClose}>
          <IconClose view="primary" size="s" />
        </button>
        {children}
      </Modal>
    </div>
  );
};
