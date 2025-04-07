import i18next from "../../../i18n/i18n";

export const getFileSizeDisplayFormat = (bytes: number): string => {
  if (isNaN(bytes) || bytes === 0) return "0 B";

  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const translationCode = 'search.' + sizes[i];
  const translatedSize = i18next.t(translationCode as unknown as TemplateStringsArray);
  return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(1))} ${translatedSize}`;
};

export const getDateDisplayFormat = (date: Date) => {
  if (!date) {
    return " - ";
  }
  
  return new Date(date).toLocaleString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

export const getValueOrDashDisplayFormat = (value: string) => {
  return value ? `${value}` : " - ";
};
