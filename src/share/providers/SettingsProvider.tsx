/* eslint-disable no-console */
import { FC, useEffect, useState } from "react";
import { keyCloakService } from "@core/auth";
import { PageError, PageLoader } from "@core/layout";
import { settingsService } from "@share/services/settings.service";
import { useObservable } from "@share/hooks/observable.hook";
import { authService } from "../../auth/auth.service";
import { UserSettings } from "../../auth/model/userSettings";
import { BASE_URL } from "@core/api";
import { useNetworkStatus } from "@share/hooks/useNetworkStatus";
import { Observable } from "@share/hooks";

export interface ISettingsProviderProps {
  children: React.ReactNode;
}

export const isNetworkConnectedObservable = new Observable<boolean>(true);

export const SettingsProvider: FC<ISettingsProviderProps> = ({ children }) => {
  const [loaded, setLoaded] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);

  const userSettings = useObservable<UserSettings | null>(
    authService.userSettings
  );
  const loadSettingsFailed = useObservable<boolean>(
    authService.loadSettingsFailed
  );
  const isElectron = navigator.userAgent.toLowerCase().includes("electron");
  console.log("const isElectron = " + isElectron, "BASE_URL" + BASE_URL);

  const { isNetworkConnected } = useNetworkStatus();
  useEffect(() => {
    console.log(isNetworkConnected);
    
    isNetworkConnectedObservable.set(isNetworkConnected);
  }, [isNetworkConnected]);

  const setErrorState = () => {
    setError(true);
  };

  useEffect(() => {
    if (userSettings) {
      setLoaded(true);
    }
  }, [userSettings]);

  useEffect(() => {
    setError(loadSettingsFailed);
  }, [loadSettingsFailed]);

  useEffect(() => {
    (async () => {
      setError(false);
      try {
        const data = await authService.getAuthData();
        if (data) {
          settingsService.setAuthData(data);
          const res = await keyCloakService.login();
          if (res) {
            await authService.loadUserSettings();
          }
        } else {
          setErrorState();
        }
      } catch (e) {
        setErrorState();
        console.error(e);
      }
    })();
  }, []);

  const body = error ? <PageError></PageError> : <PageLoader />;

  return <>{loaded ? children : body}</>;
};

export default SettingsProvider;
