import { languageEnum } from "i18n/i18n";

export class LocalStorageService {
  public setLanguage(language: languageEnum) {
    localStorage.setItem("language", language);
  }

  public getLanguage(): languageEnum  {
    return localStorage.getItem("language") as languageEnum;
  }
}

export const localStorageService: LocalStorageService =
  new LocalStorageService();
