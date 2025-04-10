import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import ruNs from "./locales/ru/storageNs.json";
import enNs from "./locales/en/storageNs.json";
import kkNs from "./locales/kk/storageNs.json";
import ugNs from "./locales/ug/storageNs.json";

export enum languageEnum {
  ru = "ru",
  en = "en",
  kk = "kk",
  ug = "ug",
}

export const defaultNS = "storageNs";

const supportedLngs = Object.values(languageEnum) as string[]
const defaultLngs = languageEnum.ru as string

const normalizeLanguage = (lang: string | undefined): string => {
  if (!lang) return defaultLngs;

  // нужно чтобы языки с локалью (en-US, en-GB и т.д.) считались как анлгийский (en)
  const normalized = lang.toLowerCase().split("-")[0];

  return supportedLngs.includes(normalized) ? normalized : defaultLngs;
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

i18next
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: defaultLngs,
    supportedLngs,
    resources,
    debug: process.env.NODE_ENV === "development",
    defaultNS,
    load: "languageOnly",
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ["localStorage", "navigator"],
      // при изменении языка при помощи i18n.changeLanguage(lang), библиотека сама сохраняет язык в сторе
      caches: ["localStorage"],
      convertDetectedLanguage: normalizeLanguage,
    },
  });

export default i18next;
