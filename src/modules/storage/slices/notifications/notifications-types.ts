import { DateRange } from "@activityLog/components/CombinedDateSelector/CombinedDateSelector";
import { ActionCreatorWithoutPayload, ActionCreatorWithPayload } from "@reduxjs/toolkit";
import { FC, ReactNode } from "react";

export type WsActions<R> = {
  connect: ActionCreatorWithPayload<string>;
  disconnect: ActionCreatorWithoutPayload;
  onConnecting?: ActionCreatorWithoutPayload;
  onOpen?: ActionCreatorWithoutPayload;
  onClose?: ActionCreatorWithoutPayload;
  onError: ActionCreatorWithPayload<string>;
  onMessage: ActionCreatorWithPayload<R>;
  send: ActionCreatorWithPayload<string | ArrayBufferLike | Blob | ArrayBufferView>;
};

export type JWTNotificationType = {
  principalId: number,
  tenantId: string,
  type: string,
  expiresIn: string,
  iat: number
}

export interface NotificationQueryRequest {
  type: "query";
  limit: number;
  offset: number;
  orderBy: string;
}

export interface NotificationQueryResponse {
  result: Notification[];
  total: number;
  totalUnseen: number;
  totalIgnoreSeenFilter: number;
  totalUnseenWithFilters: number;
}

export enum NotificationCategories {
  Folder = "folder",
  File = "file"
}

export enum NotificationObjectTypes {
  File = "8989b43b-43ac-49f5-871e-d43f04ae1084",
  Comment = "8d21aaf1-af72-4de4-a072-46a3c08632a8",
  DocumentType = "f401cf9b-5408-46b7-ba19-bda64cc49bb0",
  FileTag = "02a93b68-0b56-4a31-b1a1-e9b43fdeb60a",
  FileClassification = "f5479753-bc24-4c60-adc0-04cf7b12ed48",
  Folder = "289715df-de67-4e1a-9f34-599e15de0b18",
  Bucket = "2639462e-2de4-4598-b59e-23d22ec9afe6",
  Permission = "9354189f-a956-4b24-a277-980b7533401f",
  FileSystemSync = "a9b38804-5a7f-4b8d-86ca-efed1f2fc6e8",
  FileVersion = "f3b008c5-0fcb-4bd1-a097-fd396a4e7548",
}

export interface NotificationTranslate {
  id: number;
  language: string;
  title: string;
  category: NotificationCategories;
}

export interface NotificationConnectEvent {
  eventId: number;
  channel: NotificationChannel;
  event?: NotificationEvent;
}

export interface NotificationEvent {
  id: number;
  name: string;
  categories: NotificationCategories[];
  translations?: NotificationTranslate[];
  placeholders?: []
}

export interface NotificationEvents {
  items: NotificationEvent[];
  hasNextpage: boolean;
  hasPrevious: boolean;
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export type NotificationOrder = "asc" | "desc";

export interface NotificationSorting {
  key: string;
  order: NotificationOrder;
}

export enum NotificationChannel {
  Push = "push",
  Email = "email",
}

export interface Subscriber {
  "id": number,
  "name": string,
  "samaccountname": string,
  "email": string,
}

export interface Subscription {
  id: number;
  objectId: string;
  name: string;
  subscriber: Subscriber;
  events: Array<{
    id: number;
    channel: NotificationChannel;
    event: NotificationEvent;
  }>;
}

export interface Subscribtions {
  items: Subscription[];
  total: number;
}

export interface NotificationChangesValuesParams<R = string> {
  before?: R;
  after?: R;
}

export interface NotificationChangesValues {
  id?: NotificationChangesValuesParams;
  bucket?: NotificationChangesValuesParams;
  name?: NotificationChangesValuesParams;
  path?: NotificationChangesValuesParams;
  objectType?: NotificationChangesValuesParams<NotificationObjectTypes>;
  updatedByUserId?: NotificationChangesValuesParams;
  updatedByUserName?: NotificationChangesValuesParams;
}

export interface NotificationChanges {
  objectIds: string[];
  title: string;
  values: NotificationChangesValues;
  list: object;
}

export interface NotificationFilterValue<T = string | DateRange> {
  id?: string | number;
  name: string;
  value: T;
}

export interface NotificationFilterCondition {
  op: "=" | "!="
  | ">" | "<" | ">=" | "<="
  | "like" | "in" | "between";
  value: string | number | boolean | (string | number)[];
};

export interface NotificationFilterSettings<P> {
  component?: FC<P>;
  props?: P;
  filterer?: () => boolean;
  filterKey: string;
  condition?: NotificationFilterCondition;
}

export interface NotificationFilters {
  [key: string]: NotificationFilterCondition;
};

export interface NotificationEventLog {
  id: number;
  createdAt: string;
  updatedAt: string;
  title: string;
  createdAtSource: string;
  changes: NotificationChanges;
  event: NotificationEvent;
}

export interface NotificationMessage {
  id: number;
  messagePlain: string;
  messageHtml: ReactNode;
  messageTitleHtml: string;
  messageTitlePlain: string;
  createdAt?: string;
  seen?: boolean;
  language: string;
}

export interface Notification {
  id: number;
  eventLog: NotificationEventLog;
  subscription: Subscription;
  confirmed: boolean;
  seen: boolean;
  messages: NotificationMessage[];
}

export interface NotificationObject {
  id: number;
  message: NotificationMessage;
  event: string;
  author: {
    id: string;
    name: string;
  };
  date: string;
  seen: boolean;
  objectCategory: NotificationObjectTypes;
}