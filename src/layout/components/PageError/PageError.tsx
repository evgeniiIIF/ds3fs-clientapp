import { FC } from "react";
import "./PageError.scss";
import { Informer } from "@consta/uikit/Informer";
import { useTranslation } from "react-i18next";
import { IconExit } from "@consta/icons/IconExit";
import { keyCloakService } from "@core/auth";

export const PageError: FC = () => {
  const { t } = useTranslation();

  //ToDo: сделать проверку на есть или нет пользователя.
  // Сделана кнопка вызода чтобы при 403 и красной ошибке можно было ВЫЙТИ.
  const logout = async () => {
    await keyCloakService.logout();
  };
    
  return (
    <div className="spinner-container">
      <Informer
        status="alert"
        view="filled"
        title={t("headers.error")}
        label={t("texts.initError")}
      ></Informer>
      <div style={{
        display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", marginRight: "1rem", cursor: "pointer"
      }} onClick={() => logout()}>
        <IconExit size="s" className="layout-exit-icon" />
        <div className="layout-exit">{t("texts.logout")}</div>
      </div>
      <span className="spinner-loading-error"></span>
    </div>
  );
};
