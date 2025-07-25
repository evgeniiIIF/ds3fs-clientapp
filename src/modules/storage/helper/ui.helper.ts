import { transType } from "@storage/services/search.service";
import i18next from "../../../i18n/i18n";

export const fileSizeTypeNames: transType[] = [
  "measure.B",
  "measure.KB",
  "measure.MB",
  "measure.GB",
  "measure.TB",
];

export enum TimeZone {
  Moscow = "Europe/Moscow"
}

export const getFileSizeDisplayFormat = (bytes: number): string => {
  if (isNaN(bytes) || bytes === 0) return `0 ${i18next.t(fileSizeTypeNames[0])}`;

  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const translatedSize = i18next.t(fileSizeTypeNames[i]);

  return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(1))} ${translatedSize}`;
};

export const getDateDisplayFormat = (date: Date, timeZone?: TimeZone) => {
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

export const getValueOrDashDisplayFormat = (value: string) => {
  return value ? `${value}` : " - ";
};

export const copyText = async (strToCopy: string, callback: (() => void) | undefined = undefined) => {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(strToCopy)
      .then(() => {
        if (callback !== undefined) {
          callback();
        }
      });
  } else {
    const textArea = document.createElement("textarea");
    textArea.value = strToCopy;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand("copy");
    document.body.removeChild(textArea);

    if (callback !== undefined) {
      callback();
    }
  }
};