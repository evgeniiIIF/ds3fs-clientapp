export const formatDateToYMD = (value: Date) => {
  return `${value.getFullYear()}-${value.getMonth() + 1}-${value.getDate()}`;
};

export const formatTimeHHMMSS = (date: Date): string => {
  return date.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
};