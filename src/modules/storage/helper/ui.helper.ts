import { transType } from "@storage/services/search.service";
import i18next from "../../../i18n/i18n";

export const fileSizeTypeNames: transType[] = [
  "search.B",
  "search.KB",
  "search.MB",
  "search.GB",
  "search.TB" ,
]

export const getFileSizeDisplayFormat = (bytes: number): string => {
  if (isNaN(bytes) || bytes === 0) return `0 ${fileSizeTypeNames[0]}`;
  
  const qwe = fileSizeTypeNames;
  console.log(qwe[0]);
  console.log(qwe[1]);
  console.log(qwe[2]);
  console.log(qwe[3]);
  console.log(qwe[4]);
  console.log(qwe[5]);
  console.log(qwe[6]);
  console.log(qwe[7]);

  const i = Math.floor(Math.log(bytes) / Math.log(1024));  
  const translatedSize = i18next.t(fileSizeTypeNames[i]);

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
