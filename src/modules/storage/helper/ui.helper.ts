export const getFileSizeDisplayFormat = (bytes: number): string => {
  if (isNaN(bytes) || bytes === 0) return "0 B";

  const sizes = ["B", "KiB", "MiB", "GiB", "TiB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(1))} ${sizes[i]}`;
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
