import { AuthData, KeyCloakData } from "@core/auth";

const themeLocalStorageKey = "theme";

export enum UITheme {
  Light = "light",
  Dark = "dark",
}

export class SettingsService {
  public initTheme() {
    this.getTheme();
  }

  public getTheme(): UITheme {
    const stringValue = localStorage.getItem(themeLocalStorageKey);
    if (!stringValue || stringValue !== String(UITheme.Dark)) {
      return UITheme.Light;
    }

    return UITheme.Dark;
  }

  public setTheme(value: UITheme) {
    const stringValue = String(value);
    localStorage.setItem(themeLocalStorageKey, stringValue);
  }

  public get isLight(): boolean {
    return this.getTheme() === UITheme.Light;
  }

  public get isDark(): boolean {
    return this.getTheme() === UITheme.Dark;
  }

  public setAuthData(authData: AuthData) {
    this._authData = authData;
    this._keyCloakData = authData.keycloak;
  }

  private _authData: AuthData | null = null;
  public get authData(): AuthData | null {
    return this._authData;
  }

  public _keyCloakData?: KeyCloakData | undefined;

  public get keyCloakData(): KeyCloakData | undefined {
    return this._keyCloakData;
  }
}

export const settingsService: SettingsService = new SettingsService();
