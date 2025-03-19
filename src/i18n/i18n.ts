import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import ruNs1 from "./locales/ru/storageNs.json";
import enNs1 from "./locales/en/storageNs.json";
import kkNs1 from "./locales/kk/storageNs.json";
import ugNs1 from "./locales/ug/storageNs.json";

export enum languageEnum {
  ru = "ru",
  en = "en",
  kk = "kk",
  ug = "ug"
}

export const defaultNS = "storageNs";
const findSupportedLanguage = (lang: string | null) => {
  if (lang) {
    return Object.values(languageEnum).find(item => item === lang as languageEnum)
  }
}
const browserLanguage = findSupportedLanguage(navigator.language.split("-")[0]);
const savedLanguage = findSupportedLanguage(localStorage.getItem("language"));
const currentLanguage = savedLanguage ? savedLanguage :
  browserLanguage ? browserLanguage : languageEnum.ru;

const resources = {
  ru: {
    storageNs: ruNs1,
  },
  en: {
    storageNs: enNs1,
  },
  kk: {
    storageNs: kkNs1,
  },
  ug: {
    storageNs: ugNs1,
  },
};

i18next.use(initReactI18next).init({
  lng: currentLanguage,
  debug: process.env.NODE_ENV === "development",
  resources,
  defaultNS,
  interpolation: {
    escapeValue: false,
  },
});

export default i18next;
