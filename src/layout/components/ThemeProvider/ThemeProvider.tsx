import { FC, useEffect } from 'react';
import { settingsService } from '../../../share/services/settings.service';

export interface IThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: FC<IThemeProviderProps> = ({ children }) => {
  useEffect(() => {
    settingsService.initTheme();        
  }, []);

  return (
    <>
     {children}
    </>
  )
};

export default ThemeProvider; 