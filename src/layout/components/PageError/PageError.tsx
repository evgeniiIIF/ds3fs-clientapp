import { FC } from "react";
import "./PageError.scss";
import { Informer } from "@consta/uikit/Informer";
import { useTranslation } from "react-i18next";

export const PageError: FC = () => {
  const { t } = useTranslation();

  return (
    <div className="spinner-container">
      <Informer
        status="alert"
        view="filled"
        title={t("headers.error")}
        label={t("texts.initError")}
      ></Informer>
      <span className="spinner-loading-error"></span>
    </div>
  );
};
