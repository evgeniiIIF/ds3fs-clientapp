import { keyCloakService } from "@core/auth";
import { FC } from "react";
import { Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { IconExit } from "@consta/icons/IconExit";
import logoWhiteSrc from "../assets/images/logo-white-text.png";
import logoSrc from "../assets/images/logo.png";
import "./Layout.scss";

type LayoutProps = object;

export const Layout: FC<LayoutProps> = () => {
  const { t } = useTranslation();

  const logout = async () => {
    await keyCloakService.logout();
  };

  return (
    <>
      <header className="header">
        <div style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
          <img src={logoSrc} alt="logo" />
          <img src={logoWhiteSrc} alt="logo" />
        </div>

        <div className="spacer"></div>

        <div style={{
          display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", marginRight: "1rem", cursor: "pointer"
        }} onClick={() => logout()}>
          <IconExit size="s" className="layout-exit-icon" />
          <div className="layout-exit">{t("texts.logout")}</div>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </>
  );
};
