import { FC } from "react";
import { Outlet } from "react-router";
import { HeaderLogo } from "@storage/components/Layout/HeaderLogo";
import "./Layout.scss";
import { LanguageSelect, SettingsMenu } from "@storage/components";

type LayoutProps = object;

export const Layout: FC<LayoutProps> = () => {
  return (
    <>
      <header className="header">
        <div className="header__container">
          <HeaderLogo></HeaderLogo>
        </div>
        <div className="header__container">
          <LanguageSelect />
          <SettingsMenu />
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </>
  );
};
