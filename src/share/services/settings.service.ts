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
}

export const settingsService: SettingsService = new SettingsService();