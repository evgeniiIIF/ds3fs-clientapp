/* eslint-disable no-console */
import { ProxyBase } from "@core/api";
import { AuthData } from "@core/auth";
import { UserData, UserSettings } from "./model/userSettings";

interface AppSettingsDto {
  keycloakUrl: string;
  keycloakRealm: string;
  keycloakClientId: string;
}

export class AuthProxyService extends ProxyBase {
  public async getAuthData(): Promise<AuthData | null> {
    return await fetch(this.createUrl("app", false), {
      method: "GET",
    }).then((response) => {
      return this.getResponseData<AppSettingsDto>(response);
    }).then((dto) => {
      if (!dto.data) {
        return null;
      }
      const data: AuthData = {
        keycloak: {
          url: dto.data.keycloakUrl,
          realm: dto.data.keycloakRealm,
          clientId: `${dto.data.keycloakClientId}-pub`,
        }
      };
      return data;
    }).catch(() => {
      return null;
    });
  }

  public async getUserSettings(): Promise<UserSettings | null> {
    const options: RequestInit = this.createRequestOptions();
    return await fetch(this.createUrl("app/userSettings", false), options)
      .then((response) => {
        return this.getResponseData<UserSettings>(response);
      })
      .then(data => {
        if (!data?.data) {
          throw String("Empty user settings data");
        }
        return data?.data;
      })
      .catch(e => {
        console.log(e);
        return null;
      });
  }

  public async saveUserData(userData: UserData): Promise<void> {
    const options: RequestInit = this.createRequestOptions("PUT");
    options.body = JSON.stringify(userData);
    await fetch(this.createUrl("users/me"), options);
  };

  public async getNotificationToken(): Promise<string | null> {
    const options: RequestInit = this.createRequestOptions();

    return await fetch(this.createUrl("notifications/tokenForRealTime"), options)
      .then((response) => {
        return this.getResponseData<{ token: string }>(response);
      })
      .then(data => {
        if (!data?.data?.token) {
          throw new Error("Failed to get notification token");
        }

        return data?.data?.token;
      })
      .catch(e => {
        console.error(e);
        return null;
      });
  }

  private static _instance: AuthProxyService | null = null;
  public static get instance(): AuthProxyService {
    if (!AuthProxyService._instance) {
      AuthProxyService._instance = new AuthProxyService();
    }

    return AuthProxyService._instance;
  }
}
