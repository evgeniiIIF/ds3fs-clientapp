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
  markAsSeen
} from "./notifications-action";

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

  if (onMessage.match(action)) {
    const { type, response } = action.payload;

    if (type === "notification") {
      dispatch(send(JSON.stringify({
        type: "query",
        limit: 10,
        offset: 0,
        orderBy: "eventLog.createdAtSource desc"
      })));
    }

    if (type === "seen") {
      const res = response as { ids: number[] };

      dispatch(markAsSeen(res.ids));
    }
  }

  next(action);
};