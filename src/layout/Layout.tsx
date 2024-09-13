import { FC } from 'react';
import { Link } from 'react-router-dom';
import { Outlet } from 'react-router-dom';
import './Layout.scss';
import { MDBBtn } from 'mdb-react-ui-kit';

interface LayoutProps {}

export const Layout: FC<LayoutProps> = () => {
  return (
    <>
      <header className='header'>
        <Link to='/'>Главная страница</Link>
        <div className='spacer'></div>
        <MDBBtn>Выход</MDBBtn>
      </header>
      <main className='main'>
        <Outlet />
      </main>
    </>
  );
};
