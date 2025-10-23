/* eslint-disable no-console */
import { FC, useEffect, useState } from "react";
import { keyCloakService } from "@core/auth";
import { PageError, PageLoader } from "@core/layout";
import { settingsService } from "@share/services/settings.service";
import { useObservable } from "@share/hooks/observable.hook";
import { useSettings } from "@storage/context/SettingsContext";
import { authService } from "../../auth/auth.service";
import { UserSettings } from "../../auth/model/userSettings";

export interface ISettingsProviderProps {
  children: React.ReactNode;
}

export const SettingsProvider: FC<ISettingsProviderProps> = ({ children }) => {
  const [loaded, setLoaded] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);

  const { withNotifications } = useSettings();
  const userSettings = useObservable<UserSettings | null>(authService.userSettings);
  const loadSettingsFailed = useObservable<boolean>(authService.loadSettingsFailed);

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
            if (withNotifications) {
              await authService.loadNotificationToken();
            }
          }
        } else {
          setErrorState();
        }
      } catch (e) {
        setErrorState();
        console.error(e);
      }
    })();
  }, [withNotifications]);

  const body = error ? <PageError></PageError> : <PageLoader />;

  return <>{loaded ? children : body}</>;
};

export default SettingsProvider;
