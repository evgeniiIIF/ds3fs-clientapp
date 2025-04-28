import {
  AppMessage,
  MessageChannelType,
  MessageType,
} from "@nativeAppApi/models/MessageBridge.model";

type Listener = (message: AppMessage) => void;

export class MessageBridge {
  private channel: BroadcastChannel;
  private listeners: Map<MessageType, Listener[]> = new Map();

  constructor(channelName: string) {
    this.channel = new BroadcastChannel(channelName);
    this.channel.onmessage = this.handleMessage;
  }

  private handleMessage = (event: MessageEvent<AppMessage>) => {
    // console.log("listenets ", this.listeners);
    // console.log("chennel ", this.channel);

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
  // destroy() {
  //   this.channel.close();
  //   this.listeners.clear();
  // }
}

export const bridge = new MessageBridge(MessageChannelType.appChannel);
export const bridge2 = new MessageBridge(MessageChannelType.secondChannel);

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
//   payload: { status: "success" },
// });

// 3. Слушать

// bridge.on("FORCE_RELOAD", (message) => {});






// ############### VARIANT 2 #################

// import {
//   AppMessage,
//   MessageType,
// } from "@nativeAppApi/models/MessageBridge.model";

// type Listener = (message: AppMessage) => void;

// class MessageBridge {
//   private channels: Map<string, BroadcastChannel> = new Map();
//   private listeners: Map<string, Map<MessageType, Listener[]>> = new Map();

//   // Создание/получение канала
//   public listen(channelName: string) {
//     if (!this.channels.has(channelName)) {
//       const channel = new BroadcastChannel(channelName);
//       channel.onmessage = this.handleMessage(channelName);

//       this.channels.set(channelName, channel);
//       this.listeners.set(channelName, new Map());
//     }

//     return {
//       on: (type: MessageType, callback: Listener) =>
//         this.on(channelName, type, callback),
//       send: (message: AppMessage) => this.send(channelName, message),
//       destroy: () => this.destroyChannel(channelName),
//     };
//   }

//   private handleMessage =
//     (channelName: string) => (event: MessageEvent<AppMessage>) => {
//       // console.log("listeners: ", this.listeners);

//       const { type } = event.data;
//       const channelListeners = this.listeners.get(channelName);
//       // console.log("channelListeners: ", channelListeners);

//       channelListeners?.get(type)?.forEach((callback) => callback(event.data));
//     };

//   private on(channelName: string, type: MessageType, callback: Listener) {
//     const channelListeners = this.listeners.get(channelName)!;

//     if (!channelListeners.has(type)) {
//       channelListeners.set(type, []);
//     }

//     channelListeners.get(type)!.push(callback);
//   }

//   private send(channelName: string, message: AppMessage) {
//     this.channels.get(channelName)?.postMessage(message);
//   }

//   private destroyChannel(channelName: string) {
//     this.channels.get(channelName)?.close();
//     this.channels.delete(channelName);
//     this.listeners.delete(channelName);
//   }

//   // Полная очистка
//   public destroy() {
//     this.channels.forEach((ch) => ch.close());
//     this.channels.clear();
//     this.listeners.clear();
//   }
// }

// export const messageBridge = new MessageBridge();
// const bridge = messageBridge.listen("app-channel");
