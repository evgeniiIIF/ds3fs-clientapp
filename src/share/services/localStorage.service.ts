import { languageEnum } from "i18n/i18n";

export class LocalStorageService {
  public setLanguage(language: languageEnum) {
    localStorage.setItem("language", language);
  }

  public getLanguage() {
    return localStorage.getItem("language");
  }
}

export const localStorageService: LocalStorageService =
  new LocalStorageService();
