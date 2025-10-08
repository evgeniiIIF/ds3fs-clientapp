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
  return filename.split(".").slice(-1)[0].toLowerCase();
};