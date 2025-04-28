import { Network } from "@capacitor/network";
import { App } from "@capacitor/app";
import { bridge } from "@nativeAppApi/utils/MessageBridge";

// Инициализация синхронизации
export const initNetworkSync = () => {
  // Слушатель изменения сети
  console.log("initNetworkSync");

  Network.addListener("networkStatusChange", async ({ connected }) => {
    if (connected) {
      sendSyncCommand();
    }
  });

  // Слушатель возвращения в приложение
  App.addListener("appStateChange", ({ isActive }: { isActive: boolean }) => {
    console.log("appStateChange " + isActive);
    if (isActive) {
      console.log("appStateChange" + isActive);

      sendSyncCommand();
    }
  });
};

// Отправка команды сервис-воркеру
const sendSyncCommand = () => {
  console.log("sendSyncCommand");

  // if (navigator.serviceWorker?.controller) {
  //   console.log("navigator.serviceWorker.controller.postMessage");

  //   navigator.serviceWorker.controller.postMessage({ type: "SYNC_NOW" });
  // }

  bridge.send({ type: "SYNC", sender: "client" });
};
