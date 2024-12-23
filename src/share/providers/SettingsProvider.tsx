import { keyCloakService, authService } from "@core/auth";
import { PageError, PageLoader } from "@core/layout";
import { settingsService } from "@share/services";
import { FC, useEffect, useState } from "react";

export interface ISettingsProviderProps {
  children: React.ReactNode;
}

export const SettingsProvider: FC<ISettingsProviderProps> = ({ children }) => {
  const [loaded, setLoaded] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);

  const setErrorState = () => {
    setError(true);
  };

  useEffect(() => {
    (async () => {
      setError(false);
      try {
        const data = await authService.authUser();
        if (data) {
          settingsService.setAuthData(data);

          const res = await keyCloakService.login();
          if (res) {
            setLoaded(true);
          }
        } else {
          setErrorState();
        }
      } catch (e) {
        setErrorState();
        // eslint-disable-next-line no-console
        console.error(e);
      }
    })();
  }, []);

  const body = error ? <PageError></PageError> : <PageLoader />;

  return <>{loaded ? children : body}</>;
};

export default SettingsProvider;
