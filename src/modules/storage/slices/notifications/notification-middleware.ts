import { Middleware } from "@reduxjs/toolkit";
import { socketMiddleware } from "@storage/services/middleware/socket.middleware";
import { RootState } from "../store";
import {
  connect,
  disconnect,
  onConnecting,
  onOpen,
  onError,
  onClose,
  onMessage,
  send,
  markAsSeen,
  loadNextPage,
  updateNotifications,
  getNextPage,
  markAsSeenAll,
} from "./notifications-action";
import { NotificationQueryResponse } from "./notifications-types";

export const notificationSocketMiddleWare = socketMiddleware({
  connect,
  disconnect,
  onConnecting,
  onOpen,
  onError,
  onClose,
  onMessage,
  send,
});

export const notificationMiddleware: Middleware<Record<string, never>, RootState> = store => next => action => {
  const { dispatch } = store;
  const state = store.getState();
  const { notifications } = state;

  if (loadNextPage.match(action)) {
    const { page, pageLimit, total } = state.notifications;
    const offset = page * pageLimit;

    if (offset < total) {
      dispatch(send(JSON.stringify({
        type: "query",
        orderBy: "eventLog.createdAtSource desc",
        limit: pageLimit,
        offset,
      })));
    }
  }

  if (onMessage.match(action)) {
    const { isPageLoading, isLastPage } = state.notifications;
    const { type, response } = action.payload;

    if (type === "notification") {
      dispatch(send(JSON.stringify({
        type: "query",
        limit: notifications.page * notifications.pageLimit,
        offset: 0,
        orderBy: "eventLog.createdAtSource desc"
      })));
    }

    if (type === "query") {
      const res = response as NotificationQueryResponse;
      if (isPageLoading && !isLastPage) {
        dispatch(getNextPage(res));
      } else {
        dispatch(updateNotifications(res));
      }
    }

    if (type === "seen") {
      const res = response as { ids?: number[]; lastSeenDate?: string };

      if (res.ids) {
        dispatch(markAsSeen(res.ids));
      } else {
        dispatch(markAsSeenAll());
      }
    }
  }

  next(action);
};