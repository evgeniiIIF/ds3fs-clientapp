import { settingsService } from "@share/services";
import Keycloak from "keycloak-js";

const useOldPath = false;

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

    return this._keycloak;
  }

  public get token(): string | undefined {
    return this.keycloak.token;
  }

  public async logout(): Promise<boolean> {
    return await this.keycloak
      .logout({
        logoutMethod: "POST",
        redirectUri: window.location.origin,
      })
      .then(() => {
        return true;
      })
      .catch((e) => {
        // eslint-disable-next-line no-console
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
        // eslint-disable-next-line no-console
        console.error(e);
        // return false;
      });
  }

  public async login(): Promise<boolean> {
    await this.init();

    if (!this.authenticated()) {
      await this.keycloak.login().catch((e) => {
        // eslint-disable-next-line no-console
        console.error(`keycloak init exception: ${e}`);
        return false;
      });
      return true;
      // return await this.keycloak.init({
      //   onLoad: 'check-sso', // 'check-sso'
      //   checkLoginIframe: false
      // })
      // .catch((e) => {
      //   console.log(`keycloak init exception: ${e}`);
      //   return false;
      // });
    }

    if (this.authenticated()) {
      this.checkTokenUpdate();
    }

    return this.authenticated();
  }

  private updateTokenInterval?: NodeJS.Timeout;

  private checkTokenUpdate() {
    if (this.updateTokenInterval) {
      clearInterval(this.updateTokenInterval);
    }

    this.updateTokenInterval = setInterval(
      () => {
        try {
          this.keycloak.updateToken();
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error(e);
        }
      },
      1000 * 60 * 1
    );
  }

  public async checkAuth() {
    if (this.keycloak.isTokenExpired()) {
      await this.keycloak.login();
    }
  }
}

export const keyCloakService: KeyCloakService = new KeyCloakService();
