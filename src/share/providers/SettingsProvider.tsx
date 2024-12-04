import { FC, useEffect, useState } from 'react';
import PageLoader from '../../layout/components/PageLoader/PageLoader';
import { authService } from '../../auth/auth.service';
import { settingsService } from '../services/settings.service';
import { keyCloakService } from '../../auth/keyCloak.service';
import { MDBBtn } from 'mdb-react-ui-kit';

export interface ISettingsProviderProps {
  children: React.ReactNode;
}

export const SettingsProvider: FC<ISettingsProviderProps> = ({ children }) => {  
  const [loaded, setLoaded] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      setError(false);
      try {
        const data = await authService.authUser();
        if (data) {
          settingsService.setAuthData(data);

          const res = await keyCloakService.login();
          if (res) {
            setError(true);
            setLoaded(true);          
          }
        }        
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error(e);
      } 
    })();
  }, []);

  const logout = async () => {
    await keyCloakService.logout();    
  }

  const body = error ? <div><MDBBtn onClick={() => logout()}>Выход</MDBBtn></div> : <PageLoader />;

  return (
    <>
      {loaded ? children : body}
    </>
  )
};

export default SettingsProvider; 