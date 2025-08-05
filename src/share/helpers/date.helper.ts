import i18next from "i18next";

export enum TimeZone {
  Moscow = "Europe/Moscow",
  UTC = "UTC"
}

export const dateConverting = (value: Date) => {
  return `${value.getFullYear()}-${value.getMonth() + 1}-${value.getDate()}`;
};

export const formatTimeHHMMSS = (date: Date): string => {
  return [
    date.getHours(),
    date.getMinutes(),
    date.getSeconds()
  ].map(num => String(num).padStart(2, "0")).join(":");
};

export const isDateExpired = (expiryDate: Date): boolean => {
  const currentDate = new Date();

  return currentDate.getTime() > expiryDate.getTime();
};

export const getShortDateDisplayFormat = (date: Date) => {
  if (!date) {
    return " - ";
  }

  return new Date(date).toLocaleString(i18next.language, {
    day: "numeric",
    month: "numeric",
    year: "numeric"
  });
};

export const getFullDateTimeDisplayFormat = (date: Date, timeZone?: TimeZone) => {
  if (!date) {
    return " - ";
  }

  return new Date(date).toLocaleString(i18next.language, {
    timeZone: timeZone,
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

export const getEndDayDate = (date: Date) => {
  const newDate = new Date(date);
  newDate.setDate(newDate.getDate() + 1);
  newDate.setSeconds(newDate.getSeconds() - 1);
  
  return newDate;
};

export const isMoscowTimeZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone === TimeZone.Moscow;
  } catch {
    // Для браузеров, которые не поддерживают timeZone
    return new Date().getTimezoneOffset() === -180; // UTC+3
  }
};

export const convertingStringToSeconds = (string: string): number  => {
  const unit = string.slice(-1); // Получаем последний символ (единицу измерения)
  const value = parseInt(string.slice(0, -1), 10); // Получаем числовое значение

  switch (unit) {
    case "s": // секунды
      return value;
    case "m": // минуты
      return value * 60;
    case "h": // часы
      return value * 60 * 60;
    case "d": // дни
      return value * 60 * 60 * 24;
    case "w": // недели
      return value * 60 * 60 * 24 * 7;
    default:
      throw new Error(`Unknown converting unit: ${unit}`);
  }
};