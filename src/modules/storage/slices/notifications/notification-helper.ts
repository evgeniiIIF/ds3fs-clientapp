import { HTMLRenderer } from "@storage/components/HTMLRenderer/HTMLRenderer";
import { NotificationEvent, NotificationFilterCondition, NotificationFilterValue, NotificationMessage, NotificationObjectTypes } from "./notifications-types";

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

export const getMessageByLang = (messages: NotificationMessage[], lang: string): NotificationMessage => {
  if (!messages.length) throw new Error("Messages array is empty");

  return messages.find(m => m.language === lang) ?? messages[0];
};

export const getEventLabelById = (events: NotificationEvent[], lang: string, id: number) => {
  const currentEvent = events.find(e => e.id === id);
  if (!currentEvent) return "";
  return currentEvent.translations?.find(t => t.language === lang)?.title ?? "";
};

export const messageTemplateHandler = (
  message: NotificationMessage,
  category?: NotificationObjectTypes,
  bucket?: string,
  prefix?: string,
): NotificationMessage => {
  if (typeof message.messageHtml === "string" && message.messageHtml.includes("#url#") && category && bucket && prefix) {
    const link = getObjectLink(category, bucket, prefix);
    message.messageHtml = HTMLRenderer({ html: message.messageHtml.replace(/#url#/g, link) });
  }

  return message;
};

export const isValidKey = <T extends object>(
  obj: T,
  key: string | number | symbol
): key is keyof T => {
  return key in obj;
};

export const getFilterObjectByKey = (filterKey: string, value: NotificationFilterValue | NotificationFilterValue[]): { key: string, condition?: NotificationFilterCondition } => {
  switch (filterKey) {
    case "message": return {
      key: "messages",
      condition: value && {
        op: "like",
        value: `%${(value as NotificationFilterValue).value}%`,
      },
    };

    case "author": return {
      key: "eventLog.changes.values.updatedByUserName.after",
      condition: value && {
        op: "like",
        value: `%${(value as NotificationFilterValue).value}%`,
      },
    };

    case "date": return {
      key: "eventLog.createdAtSource",
      condition: value && {
        op: "like",
        value: `%${(value as NotificationFilterValue).value}%`,
      },
    };

    default: return {
      key: `${filterKey}.id`,
      condition: Array.isArray(value) ? {
        op: "in",
        value: value.map((v: NotificationFilterValue) => v.id ?? v.name),
      } : undefined,
    };
  }
};