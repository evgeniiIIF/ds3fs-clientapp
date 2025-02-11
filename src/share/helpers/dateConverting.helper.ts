export const dateConverting = (value: Date) => {
  return `${value.getFullYear()}-${value.getMonth() + 1}-${value.getDate()}`;
};