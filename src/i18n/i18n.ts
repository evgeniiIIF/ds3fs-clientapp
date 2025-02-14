import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import ruNs1 from "./locales/ru/storageNs.json";
import enNs1 from "./locales/en/storageNs.json";

export const defaultNS = "storageNs";

const resources = {
  ru: {
    storageNs: ruNs1,
  },
  en: {
    storageNs: enNs1,
  },
};

i18next.use(initReactI18next).init({
  lng: "ru",
  // debug: process.env.NODE_ENV === "development",
  resources,
  defaultNS,
  interpolation: {
    escapeValue: false,
  },
});

export default i18next;
