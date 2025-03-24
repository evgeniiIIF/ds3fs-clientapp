import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import { localStorageService } from "@share/services";
import ruNs from "./locales/ru/storageNs.json";
import enNs from "./locales/en/storageNs.json";
import kkNs from "./locales/kk/storageNs.json";
import ugNs from "./locales/ug/storageNs.json";

export enum languageEnum {
  ru = "ru-RU",
  en = "en-EN",
  kk = "kk-KK",
  ug = "ug-UG",
}

export const defaultNS = "storageNs";
const findSupportedLanguage = (lang: string | undefined): languageEnum | undefined => {
  if (lang) {
    return Object.values(languageEnum).find(item => item === lang as languageEnum);
  }
};

const getInitialLanguage = (): languageEnum => {
  const browserLanguage = navigator.language;
  const savedLanguage =  localStorageService.getLanguage();
  const defaultLanguage = languageEnum.ru;
  return findSupportedLanguage(savedLanguage ?? browserLanguage) ?? defaultLanguage;
};

const resources = {
  ru: {
    storageNs: ruNs,
  },
  en: {
    storageNs: enNs,
  },
  kk: {
    storageNs: kkNs,
  },
  ug: {
    storageNs: ugNs,
  },
};

i18next.use(initReactI18next).init({
  lng: getInitialLanguage(),
  debug: process.env.NODE_ENV === "development",
  resources,
  defaultNS,
  interpolation: {
    escapeValue: false,
  },
});

export default i18next;
