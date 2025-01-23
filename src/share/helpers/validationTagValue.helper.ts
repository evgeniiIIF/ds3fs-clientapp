export const validationTagValue = (value: string) => {
  const regex = /[\w@/-]/g;
  return !!value.split('').find(item => !item.match(regex))
}