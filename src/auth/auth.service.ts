import { Observable } from "@share/hooks/observable";
import { UserSettings } from "./model/userSettings";
import { AuthData } from "./model/authData";
import { AuthProxyService } from "./authProxy.service";

export class AuthService {
  public userSettings = new Observable<UserSettings | null>(null);
  public loadSettingsFailed = new Observable<boolean>(false);

  public async loadUserSettings() {
    const settings = await AuthProxyService.instance.getUserSettings();
    if (settings) {
      this.userSettings.set(settings);      
    } else {
      this.loadSettingsFailed.set(true);
    }
  }

  public async getAuthData(): Promise<AuthData | null> {
    return await AuthProxyService.instance.getAuthData();
  }
}

export const authService: AuthService = new AuthService();
