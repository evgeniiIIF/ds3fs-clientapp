import Cookies from "universal-cookie";
import { Observable } from "@share/hooks/observable";
import { getPathNameByFilePrefix } from "@share/helpers";
import { ObjectsPolicy, ObjectType, PolicyModel } from "../modules/policy/models/model";
import { UserData, UserSettings } from "./model/userSettings";
import { AuthData } from "./model/authData";
import { AuthProxyService } from "./authProxy.service";

export class AuthService {
  public userSettings = new Observable<UserSettings | null>(null);
  public notificationToken = new Observable<UserSettings | null>(null);
  public objectsPolicy = new Observable<ObjectsPolicy>(new ObjectsPolicy());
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

  public async loadNotificationToken() {
    const { accessToken, refreshToken } = await AuthProxyService.instance.getNotificationToken();
    const cookies = new Cookies(null, { path: "/" });

    cookies.set("tingAccessToken", accessToken);
    cookies.set("tingRefreshToken", refreshToken);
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

  public addObjectPolicy(policy: PolicyModel, objectType: ObjectType) {
    if (!policy) {
      return;
    }

    const current = this.objectsPolicy.get();
    current.addPolicy(this.GetPolicyByObject(policy, objectType));
    this.objectsPolicy.set(current.clone());
  }

  private GetPolicyByObject(objectPolicy: PolicyModel, objectType: ObjectType): PolicyModel {
    switch (objectType) {
      case ObjectType.File:
        return {
          prefix: getPathNameByFilePrefix(objectPolicy.prefix),
          actions: objectPolicy.actions
        };
      default:
        return objectPolicy;
    }
  }
}

export const authService: AuthService = new AuthService();
