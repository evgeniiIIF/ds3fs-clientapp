import { BASE_URL, ProxyBase } from "@core/api";
import { AuthData } from "@core/auth";

interface AppSettingsDto {
  keycloakUrl: string;
  keycloakRealm: string;
  keycloakClientId: string;
}

export class AuthService extends ProxyBase {
  public async authUser(): Promise<AuthData | null> {
    return await fetch(this.createUrl("app"), {
      method: "GET",
    })
      .then((response) => {
        return this.getResponseData<AppSettingsDto>(response);
      })
      .then((dto) => {
        if (!dto.data) {
          return null;
        }
        const data: AuthData = {
          keycloak: {
            url: dto.data.keycloakUrl,
            realm: dto.data.keycloakRealm,
            clientId: `${dto.data.keycloakClientId}-pub`,
          },
        };
        return data;
      })
      .catch(() => {
        return null;
      });
  }

  override createUrl(url: string) {
    if (!url || url[0] !== "/") {
      url = `/${url}`;
    }

    return `${BASE_URL}${url}`;
  }
}

export const authService: AuthService = new AuthService();
