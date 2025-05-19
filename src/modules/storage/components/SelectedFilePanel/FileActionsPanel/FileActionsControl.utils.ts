export const checkShowEditButton = (mimeType: string): boolean => {
  switch (mimeType) {
    case "application/pdf":
    case "text/plain":
    case 'application/msword':
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    case 'application/vnd.ms-excel':
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      return true;
    default:
      return false;
  }
};