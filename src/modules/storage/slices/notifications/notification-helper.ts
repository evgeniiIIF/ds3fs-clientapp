import { HTMLRenderer } from "@storage/components/HTMLRenderer/HTMLRenderer";
import { NotificationEvent, NotificationMessage, NotificationObjectTypes } from "./notifications-types";
import { TreeTypes } from "../bucketObjects/bucketObjects-types";
import { getParentPrefix } from "../bucketObjects/bucketObjects-helpers";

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

export const getMessageByLang = (messages: NotificationMessage[], lang: string): NotificationMessage => {
  if (!messages.length) throw new Error("Messages array is empty");

  return messages.find(m => m.language === lang) ?? messages[0];
};

export const getEventLabelById = (events: NotificationEvent[], lang: string, id: number) => {
  const currentEvent = events.find(e => e.id === id);
  if (!currentEvent) return "";
  return currentEvent.translations?.find(t => t.language === lang)?.title ?? "";
};

export const getObjectLink = (category?: NotificationObjectTypes, bucket?: string, prefix?: string): { link: string; objectType: TreeTypes } | undefined => {
  if (!category || !bucket || !prefix) return;

  let link = "";
  let objectType: TreeTypes = TreeTypes.folder;

  switch (category) {
    case NotificationObjectTypes.Folder:
      link = `/b/${bucket}?prefix=${prefix}`;
      break;
    case NotificationObjectTypes.File:
      link = `/b/${bucket}?prefix=${getParentPrefix(prefix)}`;
      objectType = TreeTypes.file;
      break;
  }

  return { link, objectType };
};

export const messageTemplateHandler = (
  message: NotificationMessage,
  category?: NotificationObjectTypes,
  bucket?: string,
  prefix?: string,
): NotificationMessage => {
  if (typeof message.messageHtml === "string") {
    const objectLink = getObjectLink(category, bucket, prefix);
    const link = objectLink?.link;
    const objectType = objectLink?.objectType;
    message.messageHtml = HTMLRenderer({
      html: message.messageHtml,
      to: link,
      linkState: link ? {
        object: {
          type: objectType,
          prefix: prefix,
        }
      } : undefined
    });
  }
  
  return message;
};

export const isValidKey = <T extends object>(
  obj: T,
  key: string | number | symbol
): key is keyof T => {
  return key in obj;
};