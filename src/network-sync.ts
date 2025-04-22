import { Network } from "@capacitor/network";
// import { App } from "@capacitor/app";

// Инициализация синхронизации
export const initNetworkSync = () => {
  // Слушатель изменения сети
  console.log("initNetworkSync");

  Network.addListener("networkStatusChange", async ({ connected }) => {
    if (connected) {
      sendSyncCommand();
    }
  });

  // // Слушатель возвращения в приложение
//   App.addListener("appStateChange", ({ isActive }: { isActive: boolean }) => {
//     console.log("appStateChange " + isActive);
//     if (isActive) {
//       console.log("appStateChange" + isActive);

//       sendSyncCommand();
//     }
//   });
};

// Отправка команды сервис-воркеру
const sendSyncCommand = () => {
  console.log("ssssssyyyynnnccc");

  if (navigator.serviceWorker?.controller) {
    console.log("postMessage from network-sync.ts");

    navigator.serviceWorker.controller.postMessage({ type: "SYNC_NOW" });
  }
};
