import { UIButton } from "@UIKit";
import { Text } from "@consta/uikit/Text";
import { FC } from "react";
import { useTranslation } from "react-i18next";
import { ISessionExpiredDialogProps } from "../dialogTypes";
import "./SessionExpiredDialog.scss";
import { ModalWindow } from "../modalWindow/ModalWindow";

export const SessionExpiredDialog: FC<ISessionExpiredDialogProps> = ({ resolve }) => {
  const { t } = useTranslation();
  const handleClickExit = async () => {
    resolve("logout");
  };

  const handleClickLogin = async () => {
    resolve("login");
  };

  const close = () => {
    resolve();
  };

  return (
    <ModalWindow onClose={() => close()}>
      <div className="expired-dialog">
        <div className="expired-dialog__content">
          <Text>{t("texts.sessionExpiredText")}</Text>
        </div>
        <div className="expired-dialog__actions">
          <UIButton label={"Войти повторно"} onClick={handleClickLogin} />
          <UIButton label={"Выйти из системы"} onClick={handleClickExit} />
        </div>
      </div>
    </ModalWindow>
  );
};