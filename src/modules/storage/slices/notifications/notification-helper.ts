export const mergeItemsById = <R extends {id: string | number}>(
  currentItems: R[],
  newItems: R[]
) => {
  const result = (newItems ?? []).map((newItem) => {
    const exist = (currentItems ?? []).find((currentItem) => currentItem.id === newItem.id);
    return exist ? exist : newItem;
  });
  return result;
};