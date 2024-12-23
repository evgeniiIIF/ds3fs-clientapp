import { FC } from "react";
import "./PageError.scss";
import { Informer } from "@consta/uikit/Informer";

export const PageError: FC = () => {
  return (
    <div className="spinner-container">
      <Informer
        status="alert"
        view="filled"
        title="Ошибка"
        label="Ошибка инициализации приложения"
      ></Informer>
      <span className="spinner-loading-error"></span>
    </div>
  );
};
