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

  const expiryDay = new Date(
    expiryDate.getFullYear(),
    expiryDate.getMonth(),
    expiryDate.getDate()
  );
  const today = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    currentDate.getDate()
  );

  return expiryDay < today;
};