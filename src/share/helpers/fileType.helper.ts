export const getFileTypeByExtension = (fileExtension: string): string => {
  const extension = (fileExtension.startsWith(".")
    ? fileExtension.slice(1)
    : fileExtension)
    .toLocaleLowerCase();

  switch (extension) {
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "gif":
      return "image/gif";
    case "webp":
      return "image/webp";
    case "pdf":
      return "application/pdf";
    case "txt":
      return "text/plain";
    case "mp4":
      return "video/mp4";
    default:
      return "unknown";
  }
};

export const getFileExtension = (filename: string): string => {
  // Регулярное выражение для поиска расширения
  // \. - точка
  // [0-9a-z]+ - одна или более цифр/букв
  // $ - конец строки
  // i - регистронезависимый поиск
  const regex = /^[^.]+\.([0-9a-z]+)$/i;
  const match = filename.match(regex);

  return match ? match[1].toLowerCase() : "";
};