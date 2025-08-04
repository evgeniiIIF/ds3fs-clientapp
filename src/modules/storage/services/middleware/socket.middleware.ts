import { Middleware } from "@reduxjs/toolkit";
import { WsActions } from "../../slices/notifications/notifications-types";
import { RootState } from "../../slices/store";

const RECONNECT_PERIOD = 3000;
const PING_PERIOD = 25000;

export const socketMiddleware = <R>(wsActions: WsActions<R>): Middleware<Record<string, never>, RootState> => {
  return (store) => {
    let socket: WebSocket | null = null;
    let isConnected = false;
    let isOpen = false;
    let reconnectTimer = 0;
    let url = "";
    let pingTimer: NodeJS.Timeout | undefined = undefined;

    const { connect, disconnect, onConnecting, onOpen, onError, onClose, onMessage, send } = wsActions;
    const { dispatch } = store;

    return (next) => (action) => {
      if (connect.match(action)) {
        url = action.payload;
        socket = new WebSocket(action.payload);

        if (onConnecting) dispatch(onConnecting());
        isConnected = true;

        socket.onopen = () => {
          isOpen = true;
          pingTimer = setInterval(() => {
            socket?.send(JSON.stringify({
              type: "ping",
            }));
          }, PING_PERIOD);

          if (onOpen) dispatch(onOpen());
        };

        socket.onclose = () => {
          if (pingTimer) clearInterval(pingTimer);
          if (onClose) dispatch(onClose());

          if (isConnected) {
            reconnectTimer = window.setTimeout(() => {
              dispatch(connect(url));
            }, RECONNECT_PERIOD);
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

            if (parsedData.type !== "pong") dispatch(onMessage(parsedData));
          } catch (error) {
            dispatch(onError((error as Error).message));
          }
        };
      }

      if (socket && isOpen && send.match(action)) {
        socket.send(action.payload);
      }

      if (socket && disconnect.match(action)) {
        clearTimeout(reconnectTimer);
        isConnected = false;
        isOpen = false;
        reconnectTimer = 0;
        pingTimer = undefined;
        socket.close();
        socket = null;
      }

      next(action);
    };
  };
};
