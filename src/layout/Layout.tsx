import { keyCloakService } from "@core/auth";
import { FC } from "react";
import { Link, Outlet } from "react-router-dom";
import "./Layout.scss";

type LayoutProps = object;

export const Layout: FC<LayoutProps> = () => {
  const logout = async () => {
    await keyCloakService.logout();
  };

  return (
    <>
      <header className="header">
        <Link to="/">Главная страница</Link>
        <div className="spacer"></div>
        <button onClick={() => logout()}>Выход</button>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </>
  );
};
