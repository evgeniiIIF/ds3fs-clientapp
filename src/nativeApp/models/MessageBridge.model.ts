export type MessageType = "SYNC" | "CACHE_UPDATED" | "FORCE_RELOAD" | "UPDATE_TOKEN" | "TOKEN_IS_UPDATED";

export type AppMessage = {
  type: MessageType;
  payload?: any;
  sender?: "client" | "service-worker";
};

export enum MessageChannelType {
  appChannel = "app-channel",
  secondChannel = "second-channel"
}

export type Listener = (message: AppMessage) => void;
