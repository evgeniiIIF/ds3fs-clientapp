import { FC, useEffect, useState } from "react";
import { createClassName } from "@share/helpers/styles.helper";
import { Text } from "@consta/uikit/Text";
import { UserInfoModel } from "@share/models/userInfo.model";
import { userProxyService } from "@share/services/userProxy.service";
import { formatTimeHHMMSS } from "@share/helpers";
import { IUserInfoDialogProps } from "../dialogTypes";
import { ModalWindow } from "../modalWindow/ModalWindow";
import "./UserInfoDialog.scss";


const cssRootName = "user-info-dialog";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const UserInfoDialog: FC<IUserInfoDialogProps> = ({ userId, resolve }) => {
  const [userInfo, setUserInfo] = useState<UserInfoModel | null>(null);
  const [isDataLoaded, setIsDataLoaded] = useState<boolean>(false);
  const [currentUtcTime, setCurrentUtcTime] = useState<Date>(new Date());

  useEffect(() => {
    (async () => {
      setIsDataLoaded(false);
      const response = await userProxyService.getUserInfo(userId);
      setUserInfo(response);
      setIsDataLoaded(true);
    })();
  }, [userId]);

  
  const pureUtcTime = new Date(
    currentUtcTime.getTime() + currentUtcTime.getTimezoneOffset() * 60000
  );

  const userLocalTime = (userTimeZone: number): Date => {
    return new Date(pureUtcTime.getTime() + userTimeZone * 60000);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentUtcTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <ModalWindow onClose={resolve} isLoading={!isDataLoaded}>
      <div className={cn()}>
        <div className={cn("title")}>
          <Text view="secondary" size="l">Информация о пользователе</Text>
        </div>
        {userInfo && (
          <div className={cn("info")}>
            <div className={cn("item")}>
              <div className={cn("label")}>Фамилия</div>
              <div className={cn("value")}>{userInfo?.lastName ?? "-"}</div>
            </div>
            <div className={cn("item")}>
              <div className={cn("label")}>Имя</div>
              <div className={cn("value")}>{userInfo?.firstName ?? "-"}</div>
            </div>
            <div className={cn("item")}>
              <div className={cn("label")}>Логин</div>
              <div className={cn("value")}>{userInfo?.login ?? "-"}</div>
            </div>
            <div className={cn("item")}>
              <div className={cn("label")}>Email</div>
              <div className={cn("value")}>{userInfo?.email ?? "-"}</div>
            </div>
            <div className={cn("item")}>
              <div className={cn("label")}>Email</div>
              <div className={cn("value")}>{userInfo?.email ?? "-"}</div>
            </div>
            <div className={cn("item")}>
              <div className={cn("value")}>
                <div className={cn("time")}>{formatTimeHHMMSS(userLocalTime(userInfo.timezoneOffset))}</div>
                <div className={cn("time-zone")}>{`UTC   ${userInfo.timezoneOffset >= 0 ? "+" : ""}${userInfo.timezoneOffset / 60}`}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ModalWindow>
  );
};