import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ru, enUS, kk } from "date-fns/locale";
import { Locale } from "date-fns";
import { languageEnum } from "../../i18n/i18n";

type DateFnsLocale = Locale;

const LOCALE_MAP: Record<languageEnum, DateFnsLocale> = {
  [languageEnum.ru]: ru,
  [languageEnum.en]: enUS,
  [languageEnum.kk]: kk,
  [languageEnum.ug]: ru, // Для уйгурского пока поставил ru
};

export const useDatePickerLocale = () => {
  const { i18n } = useTranslation();
  const [locale, setLocale] = useState<DateFnsLocale>(ru);

  useEffect(() => {
    const currentLanguage = i18n.language as languageEnum;

    const selectedLocale = LOCALE_MAP[currentLanguage] || ru;
    setLocale(selectedLocale);
    
  }, [i18n.language]);

  return locale;
};