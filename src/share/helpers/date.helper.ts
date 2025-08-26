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

export const getShortDateTimeDisplayFormat = (dateString: string | Date): string => {
  const date = new Date(dateString);
  const now = new Date();

  // Функция для приведения даты к началу дня (без времени)
  const startOfDay = (d: Date): Date => {
    const newDate = new Date(d);
    newDate.setHours(0, 0, 0, 0);
    return newDate;
  };

  const today = startOfDay(now);
  const inputDay = startOfDay(date);

  // Разница в днях между текущей датой и переданной
  const diffDays = Math.round((inputDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  // Форматирование времени (16:20)
  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false, // 24-часовой формат
  };
  const timeString = date.toLocaleTimeString("ru-RU", timeOptions);

  // Определение дня ("Сегодня", "Вчера", "Завтра" или дата)
  let dayString: string;
  if (diffDays === 0) {
    dayString = "Сегодня";
  } else if (diffDays === -1) {
    dayString = "Вчера";
  } else if (diffDays === 1) {
    dayString = "Завтра";
  } else {
    // Форматирование даты (13 августа 2025)
    const dateOptions: Intl.DateTimeFormatOptions = {
      day: "numeric",
      month: "long",
      year: "numeric",
    };
    dayString = date.toLocaleDateString("ru-RU", dateOptions);
  }

  return `${dayString} ${timeString}`;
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

export const convertingStringToSeconds = (string: string): number => {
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

export const formatDateRelative = (date: string): string => {
  const newDate = new Date(date);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (newDate.toDateString() === today.toDateString()) return i18next.t("date.Today");
  if (newDate.toDateString() === yesterday.toDateString()) return i18next.t("date.Yesterday");

  return newDate.toLocaleDateString(i18next.language, {
    day: "numeric",
    month: "long",
    year: newDate.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
  });
};