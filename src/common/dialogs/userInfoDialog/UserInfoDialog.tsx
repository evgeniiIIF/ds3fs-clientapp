import { FC, ReactNode, useEffect, useState } from "react";
import { createClassName } from "@share/helpers/styles.helper";
import { Text } from "@consta/uikit/Text";
import { UserInfoModel } from "@share/models/userInfo.model";
import { userProxyService } from "@share/services/userProxy.service";
import { IUserInfoDialogProps } from "../dialogTypes";
import { ModalWindow } from "../modalWindow/ModalWindow";
import "./UserInfoDialog.scss";
import { DynamicTimeDisplay } from "./dynamicTimeDisplay/DynamicTimeDisplay";

const cssRootName = "user-info-dialog";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const UserInfoDialog: FC<IUserInfoDialogProps> = ({ userId, resolve }) => {
  const [userInfo, setUserInfo] = useState<UserInfoModel | null>(null);
  const [dataError, setDataError] = useState<boolean>(false);
  const [isDataLoaded, setIsDataLoaded] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      setIsDataLoaded(false);
      const response = await userProxyService.getUserInfo(userId);

      setDataError(!response.success);
      setUserInfo(response.data ?? null);
      
      setIsDataLoaded(true);
    })();
  }, [userId]);

  const createAttributeControl = (label: string, value: string | ReactNode | null) => {
    return (
      <div className={cn("item")}>
        <div className={cn("label")}>{label}</div>
        <div className={cn("value")}>{value || "-"}</div>
      </div>
    );
  };

  return (
    <ModalWindow onClose={resolve} isLoading={!isDataLoaded}>
      <div className={cn()}>
        <div className={cn("title")}>
          <Text view="secondary" size="l">Информация о пользователе</Text>
        </div>
        {(userInfo && !dataError) && (
          <div className={cn("info")}>
            {createAttributeControl("Фамилия", userInfo.lastName)}
            {createAttributeControl("Имя", userInfo.firstName)}
            {createAttributeControl("Логин", userInfo.login)}
            {createAttributeControl("Email", userInfo.email)}
            {createAttributeControl(
              "Время у пользователя (Time zone)",
              <DynamicTimeDisplay timezoneOffset={userInfo.timezoneOffset} />
            )}
          </div>
        )}
        {(dataError || !userInfo)  && (
          <div className={cn("data-error")}>
            <Text view="alert">Ошибка получения данных</Text>
          </div>
        )}
      </div>
    </ModalWindow>
  );
};