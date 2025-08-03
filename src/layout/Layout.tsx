import { keyCloakService } from "@core/auth";
import { FC } from "react";
import { Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import { useUserSettings } from "@storage/hooks/useUserSettings";
import { IconExit } from "@consta/icons/IconExit";
import { HeaderLogo } from "@storage/components/Layout/HeaderLogo";
import "./Layout.scss";
import { LanguageSelect } from "@storage/components";

type LayoutProps = object;

export const Layout: FC<LayoutProps> = () => {
  const { t } = useTranslation();

  const logout = async () => {
    await keyCloakService.logout();
  };

  const userSettings = useUserSettings();

  return (
    <>
      <header className="header">
        <div className="header__container">
          <HeaderLogo></HeaderLogo>
        </div>
        <div className="header__container">
          <div className="layout-user-name">{userSettings?.userName ?? ""}</div>
          <LanguageSelect />
          <div style={{
            display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", marginRight: "1rem", cursor: "pointer"
          }} onClick={() => logout()}>
            <IconExit size="s" className="layout-exit-icon" />
            <div className="layout-exit">{t("texts.logout")}</div>
          </div>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </>
  );
};
