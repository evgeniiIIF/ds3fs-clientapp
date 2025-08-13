import { ActionCreatorWithoutPayload, ActionCreatorWithPayload } from "@reduxjs/toolkit";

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

export enum NotificationCategory {
  Folder = "folder",
  File = "file"
}

export interface NotificationTranslate {
  id: number;
  language: string;
  title: string;
}

export interface NotificationConnectEvent {
  eventId: number;
  channel: NotificationChannel;
  event?: NotificationEvent;
}

export interface NotificationEvent {
  id: number;
  name: string;
  category: NotificationCategory;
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