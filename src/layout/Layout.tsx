import { FC } from 'react';
import { Link } from 'react-router-dom';
import { Outlet } from 'react-router-dom';
import './Layout.scss';
import { Button } from '@mui/material';

interface LayoutProps {}

export const Layout: FC<LayoutProps> = () => {
  return (
    <>
      <header className='header'>
        <Link to='/'>Главная страница</Link>
        <div className='spacer'></div>
        <Button variant="outlined">Выход</Button>
      </header>
      <main className='main'>
        <Outlet />
      </main>
    </>
  );
};
