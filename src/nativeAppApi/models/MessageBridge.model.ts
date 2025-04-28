export type MessageType = "SYNC" | "CACHE_UPDATED" | "FORCE_RELOAD";

export type AppMessage = {
  type: MessageType;
  payload?: any;
  sender?: "client" | "service-worker";
};

export enum MessageChannelType {
  appChannel = "app-channel",
  secondChannel = "second-channel"
}
