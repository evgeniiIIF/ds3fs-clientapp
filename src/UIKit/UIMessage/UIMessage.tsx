import { Text } from "@consta/uikit/Text";
import { UIButton, UIModal, UIModalProps } from "@UIKit";
import { FC } from "react";
import "./UIMessage.scss";
import { t } from "i18next";

export interface UIMessageProps extends UIModalProps {
  title?: string;
  confirmButtonHandler?: () => void;
}

export const UIMessage: FC<UIMessageProps> = ({
  title,
  isOpen,
  onClose,
  confirmButtonHandler,
  children,
}) => {
  return (
    <UIModal
      isOpen={isOpen}
      onClose={onClose}
      className="ui-modal-message"
    >
      {title && <Text className="ui-modal-message__title" as="p" size="l" view="secondary" lineHeight="m">{title}</Text>}
      {children}

      {confirmButtonHandler && (
        <div className="ui-modal-message__footer">
          <UIButton
            label={t("buttons.yes")}
            onClick={confirmButtonHandler}
            view="primary"
          />
          <UIButton
            label={t("buttons.no")}
            onClick={onClose}
          />
        </div>
      )}
    </UIModal>
  );
};