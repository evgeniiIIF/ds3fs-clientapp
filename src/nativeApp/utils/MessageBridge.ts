import {
  AppMessage,
  Listener,
  MessageChannelType,
  MessageType,
} from "@nativeApp/models/MessageBridge.model";


// Вариант 1. Один мост для всех сообщений
export class MessageBridge {
  private channel: BroadcastChannel;
  private listeners: Map<MessageType, Listener[]> = new Map();

  constructor(channelName: string) {
    this.channel = new BroadcastChannel(channelName);
    this.channel.onmessage = this.handleMessage;
  }

  private handleMessage = (event: MessageEvent<AppMessage>) => {
    const { type } = event.data;
    const listeners = this.listeners.get(type);
    listeners?.forEach((callback) => callback(event.data));
  };

  // Подписка на сообщения
  on(type: MessageType, callback: Listener) {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, []);
    }
    this.listeners.get(type)?.push(callback);
  }

  // Отправка сообщений
  send(message: AppMessage) {
    this.channel.postMessage(message);
  }

  // Очистка
  destroy() {
    this.channel.close();
    this.listeners.clear();
  }
}

export const bridge = new MessageBridge(MessageChannelType.appChannel);

// Пример использования

// 1. Отправить с клиента

// bridge.send({
//   type: "FORCE_RELOAD",
//   sender: "client",
//   payload: {
//     data: "Data from Client App",
//   },
// });

// 2. Отправить из серсис воркера

// bridge.send({
//   type: "CACHE_UPDATED",
//   sender: "service-worker",
//   payload: {
//     data: "Data from Service Worker",
//   },
// });

// 3. Слушать

// bridge.on("FORCE_RELOAD", (message) => {});



// Вариант 2. Отдельный мост для каждого канала. 
// Например канал для событий синхронизации
// Каких то других событий приложения

// export enum MessageChannelType {
//   syncChannel = "app-channel-sync",
//   tokenChannel = "app-channel-token"
// }

// export type ChannelMessageTypes = {
//   [MessageChannelType.syncChannel]: "SYNC" | "CACHE_UPDATED" | "FORCE_RELOAD";
//   [MessageChannelType.tokenChannel]: "UPDATE_TOKEN" | "TOKEN_IS_UPDATED";
// };

// export type AppMessage<T extends MessageChannelType> = {
//   type: ChannelMessageTypes[T];
//   payload?: any;
//   sender?: "client" | "service-worker";
// };

// type Listener<T extends MessageChannelType> = (message: AppMessage<T>) => void;

// export class MessageBridge<T extends MessageChannelType> {
//   private channel: BroadcastChannel;
//   private listeners: Map<ChannelMessageTypes[T], Listener<T>[]> = new Map();

//   constructor(public readonly channelType: T) {
//     this.channel = new BroadcastChannel(channelType);
//     this.channel.onmessage = this.handleMessage;
//   }

//   private handleMessage = (event: MessageEvent<AppMessage<T>>) => {
//     const { type } = event.data;
//     const listeners = this.listeners.get(type);
//     listeners?.forEach(callback => callback(event.data));
//   };

//   on(type: ChannelMessageTypes[T], callback: Listener<T>) {
//     const listeners = this.listeners.get(type) || [];
//     listeners.push(callback);
//     this.listeners.set(type, listeners);
//   }

//   send(message: AppMessage<T>) {
//     this.channel.postMessage(message);
//   }

//   destroy() {
//     this.channel.close();
//     this.listeners.clear();
//   }
// }

// // Создание мостов с автоматическим определением типов сообщений
// export const syncBridge = new MessageBridge(MessageChannelType.syncChannel);
// export const tokenBridge = new MessageBridge(MessageChannelType.tokenChannel);

// syncBridge.send({ type: "SYNC" });
// syncBridge.on("SYNC", () => { });

// tokenBridge.send({ type: 'UPDATE_TOKEN' });
// tokenBridge.on("TOKEN_IS_UPDATED", () => { });