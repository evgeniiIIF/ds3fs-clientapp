import { MDBIcon } from 'mdb-react-ui-kit';
import { FC, useEffect, useState } from 'react';
import './ThemeSwitcher.scss';
import { Theme, settingsService } from '../../../share/services/settings.service';

export type IThemeSwitcherProps  = object

export const ThemeSwitcher: FC<IThemeSwitcherProps> = () => {
  const [theme, setTheme] = useState<Theme | undefined>(undefined);

  const changeTheme = () => {
    settingsService.setTheme(theme === Theme.Dark ? Theme.Light : Theme.Dark);
    const value = settingsService.getTheme();
    setTheme(value);    
  }

  useEffect(() => {
    const theme = settingsService.getTheme();
    setTheme(theme);
  }, []);

  return (
    <>
      {theme !== undefined && <div className='theme-switcher-root' onClick={() => changeTheme()}>      
        {theme === Theme.Light && <MDBIcon icon='moon' className='theme-switcher-icon'></MDBIcon>}
        {theme === Theme.Dark && <MDBIcon icon='sun' className='theme-switcher-icon'></MDBIcon>}      
      </div>}
    </>
  )
};

export default ThemeSwitcher; 