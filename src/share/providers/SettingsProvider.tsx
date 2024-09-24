import { FC, useEffect, useState } from 'react';
import PageLoader from '../../layout/components/PageLoader/PageLoader';
import { authService } from '../../auth/auth.service';
import { settingsService } from '../services/settings.service';

export interface ISettingsProviderProps {
  children: React.ReactNode;
}

export const SettingsProvider: FC<ISettingsProviderProps> = ({children}) => {  
  const [loaded, setLoaded] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await authService.authUser();
        if (data) {
          settingsService.setAuthData(data);
          setLoaded(true);
        }
      } catch (e) {
        
      }
    })();
  }, []);

  return (
    <>
      {loaded ? children : <PageLoader />}
    </>
  )
};

export default SettingsProvider; 