import { FC, ReactNode } from "react";
import "./ModalWindow.scss";
import { IconClose } from "@consta/icons/IconClose";

interface ModalWindowProps {
  onClose?: () => void;
  children: ReactNode;
  isOpen?: boolean;
}

export const ModalWindow: FC<ModalWindowProps> = ({ isOpen = true, onClose, children }) => {
  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (onClose && e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-window" onClick={handleOverlayClick}>
      <div className="modal-window__content">
        {onClose && (
          <button className="modal-window__close" onClick={onClose}>
            <IconClose view="primary" size="s" />
          </button>
        )}
        {children}
      </div>
    </div>
  );
};