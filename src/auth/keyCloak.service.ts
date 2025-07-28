/* eslint-disable no-console */
import { GlobalModalService, settingsService } from "@share/services";
import Keycloak from "keycloak-js";
import Cookies from "universal-cookie";

const useOldPath = false;
const cookiesTokenKey = "x-ds3fs-token";

class KeyCloakService {
  private _keycloak: Keycloak | null = null;

  public get keycloak(): Keycloak {
    if (this._keycloak) {
      return this._keycloak;
    }

    if (!settingsService.keyCloakData) {
      throw new Error("Empty Keycloak data");
    }

    const keycloakSettings = { ...settingsService.keyCloakData };

    let authHost = keycloakSettings.url;
    if (authHost.substring(authHost.length - 1, authHost.length) !== "/") {
      authHost = `${authHost}/`;
    }

    this._keycloak = new Keycloak({
      clientId: keycloakSettings.clientId,
      url: `${authHost}${useOldPath ? "auth" : ""}`,
      realm: keycloakSettings.realm,
    });

    this._keycloak.onAuthLogout = async () => {
      this.logout();
    };

    this._keycloak.onTokenExpired = async () => {
      this.updateToken();
    };

    this._keycloak.onReady = async () => {
      this.saveTokenToCookie();
    };

    return this._keycloak;
  }

  private saveTokenToCookie() {
    const token = this._keycloak?.token;
    const cookies = new Cookies();
    cookies.set(cookiesTokenKey, token);
    cookies.update();
  }

  public actualizeCookie() {
    this.saveTokenToCookie();
  }

  public clearTokenFromCookie() {
    const cookies = new Cookies();
    cookies.set(cookiesTokenKey, undefined);
    cookies.update();
  }

  public get token(): string | undefined {
    return this.keycloak.token;
  }

  public async logout(): Promise<boolean> {
    this.clearTokenFromCookie();

    if (window.location.pathname !== "/") {
      window.location.href = window.location.origin;
    }

    return await this.keycloak
      .logout({
        logoutMethod: "POST",
        redirectUri: window.location.origin,
      })
      .then(() => {
        return true;
      })
      .catch((e) => {
        console.error(`keycloak logout exception: ${e}`);
        window.location.reload();
        return false;
      });
  }

  public authenticated = () => this.keycloak.authenticated ?? false;

  public async init(): Promise<void> {
    await this.keycloak
      .init({
        onLoad: "check-sso",
        checkLoginIframe: false,
      })
      .catch((e) => {
        console.error(e);
      });
  }

  public async processAccessDeniedRequest(code: 401 | 403): Promise<void> {
    if (code === 401) {
      const result = await GlobalModalService.showSessionExpiredDialog();
      if (result === "login") {
        this.keycloak.login();
      } else if (result === "logout") {
        this.logout();
      }
    }
  }

  public async login(): Promise<boolean> {
    await this.init();

    if (!this.authenticated()) {
      await this.keycloak.login().catch((e) => {
        console.error(`keycloak init exception: ${e}`);
        return false;
      });
    }

    return this.authenticated();
  }

  public async checkAuth() {
    if (this.keycloak.isTokenExpired()) {
      await this.refreshSession();
    }
  }

  private updateToken() {
    return this.keycloak.updateToken().then(() => {
      this.saveTokenToCookie();
    });
  }

  private async refreshSession() {
    await this.updateToken().catch(async () => {
      await this.keycloak.login();
    });
  }
}

export const keyCloakService: KeyCloakService = new KeyCloakService();
