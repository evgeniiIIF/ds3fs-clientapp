import { FC } from 'react';
import { Link } from 'react-router-dom';
import { Outlet } from 'react-router-dom';
import './Layout.scss';
import { MDBBtn } from 'mdb-react-ui-kit';
import ThemeSwitcher from './components/ThemeSwitcher/ThemeSwitcher';
import { keyCloakService } from '../auth/keyCloak.service';

type LayoutProps = object;

export const Layout: FC<LayoutProps> = () => {
  const logout = async () => {
    await keyCloakService.logout();    
  }

  return (
    <>
      <header className='header'>
        <Link to='/'>Главная страница</Link>
        <div className='spacer'></div>
        <ThemeSwitcher></ThemeSwitcher>
        <MDBBtn onClick={() => logout()}>Выход</MDBBtn>
      </header>
      <main className='main'>
        <Outlet />
      </main>
    </>
  );
};
