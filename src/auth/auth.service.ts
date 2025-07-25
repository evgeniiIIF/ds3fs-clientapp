import { Observable } from "@share/hooks/observable";
import { FoldersPolicy, PolicyModel } from "../modules/policy/models/model";
import { UserData, UserSettings } from "./model/userSettings";
import { AuthData } from "./model/authData";
import { AuthProxyService } from "./authProxy.service";

export class AuthService {
  public userSettings = new Observable<UserSettings | null>(null);
  public foldersPolicy = new Observable<FoldersPolicy>(new FoldersPolicy());
  public loadSettingsFailed = new Observable<boolean>(false);

  public async loadUserSettings() {
    const settings = await AuthProxyService.instance.getUserSettings();
    if (settings) {
      this.userSettings.set(settings);
      this.saveUserData();
    } else {
      this.loadSettingsFailed.set(true);
    }
  }

  private async saveUserData() {
    const userData: UserData = {
      cultureInfo: navigator.language,
      timezoneOffset: new Date().getTimezoneOffset()
    };
    AuthProxyService.instance.saveUserData(userData);
  }

  public async getAuthData(): Promise<AuthData | null> {
    return await AuthProxyService.instance.getAuthData();
  }

  public addObjectPolicy(policy: PolicyModel) {
    if (!policy) {
      return;
    }

    const current = this.foldersPolicy.get();
    current.addPolicy(policy);
    this.foldersPolicy.set(current.clone());
  }
}

export const authService: AuthService = new AuthService();
