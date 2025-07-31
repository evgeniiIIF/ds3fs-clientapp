import { Middleware } from "@reduxjs/toolkit";
import { WsActions } from "../../slices/notifications/notifications-types";
import { RootState } from "../../slices/store";

const RECONNECT_PERIOD = 3000;

export const socketMiddleware = <R>(wsActions: WsActions<R>): Middleware<Record<string, never>, RootState> => {
  return (store) => {
    let socket: WebSocket | null = null;
    let isConnected = false;
    let reconnectTimer = 0;
    let url = "";

    const { connect, disconnect, onConnecting, onOpen, onError, onClose, onMessage } = wsActions;
    const { dispatch } = store;

    return (next) => (action) => {
      if (connect.match(action)) {
        url = action.payload;
        socket = new WebSocket(action.payload);

        if (onConnecting) dispatch(onConnecting());
        isConnected = true;

        socket.onopen = () => {
          if (onOpen) dispatch(onOpen());
        };

        socket.onclose = () => {
          if (onClose) dispatch(onClose());

          if (isConnected) {
            // reconnectTimer = window.setTimeout(() => {
            //   dispatch(connect(url));
            // }, RECONNECT_PERIOD);
          }
        };

        socket.onerror = () => {
          dispatch(onError("Error"));
        };

        socket.onmessage = (event) => {
          const { data } = event;

          try {
            const parsedData = JSON.parse(data);

            /**
             * TODO:
             * Добавить обновление устаревшего токена
             */

            dispatch(onMessage(parsedData));
          } catch (error) {
            dispatch(onError((error as Error).message));
          }
        };
      }

      if (socket && disconnect.match(action)) {
        clearTimeout(reconnectTimer);
        isConnected = false;
        reconnectTimer = 0;
        socket.close();
        socket = null;
      }

      next(action);
    };
  };
};
