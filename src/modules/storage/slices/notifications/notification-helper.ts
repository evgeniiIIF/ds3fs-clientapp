import { NotificationMessage, NotificationObjectTypes } from "./notifications-types";

export const mergeItemsById = <R extends { id: string | number }>(
  currentItems: R[],
  newItems: R[]
) => {
  const result = (newItems ?? []).map((newItem) => {
    const exist = (currentItems ?? []).find((currentItem) => currentItem.id === newItem.id);
    return exist ? exist : newItem;
  });
  return result;
};

export const getObjectLink = (category: NotificationObjectTypes, bucket: string, prefix: string): string => {
  let link = "";
  switch (category) {
    case NotificationObjectTypes.Folder:
      link = `/b/${bucket}?prefix=${prefix}`;
      break;
    case NotificationObjectTypes.File:
      link = `/f/${bucket}/${prefix}`;
      break;

    default:
      link = "";
      break;
  }

  return link;
};

export const messageTemplateHandler = (
  message: NotificationMessage,
  category?: NotificationObjectTypes,
  bucket?: string,
  prefix?: string,
): NotificationMessage => {
  if (message.messageHtml.includes("#url#") && category && bucket && prefix) {
    const link = getObjectLink(category, bucket, prefix);
    message.messageHtml = message.messageHtml.replace(/#url#/g, link);
  }

  return message;
};