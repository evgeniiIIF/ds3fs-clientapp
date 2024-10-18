import { AuthData } from "../../auth/model/authData";
import { KeyCloakData } from "../../auth/model/keyCloakData";

const themeLocalStorageKey = 'theme';

export enum Theme {
  Light = 'light',
  Dark = 'dark'
}

export class SettingsService {
  public initTheme() {
    const theme = this.getTheme();
    document.documentElement.dataset.theme = String(theme);
  }

  public getTheme(): Theme {
    const stringValue = localStorage.getItem(themeLocalStorageKey);
    if (!stringValue || stringValue !== String(Theme.Dark)) {
      return Theme.Light;
    }

    return Theme.Dark;
  }  

  public setTheme(value: Theme) {
    const stringValue = String(value);
    document.documentElement.dataset.theme = stringValue;
    localStorage.setItem(themeLocalStorageKey, stringValue);
  }

  public get isLight(): boolean {
    return this.getTheme() === Theme.Light;
  }
  
  public get isDark(): boolean {
    return this.getTheme() === Theme.Dark;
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