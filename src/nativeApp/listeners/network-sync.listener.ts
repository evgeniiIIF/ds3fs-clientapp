import { Network } from "@capacitor/network";
import { App } from "@capacitor/app";
import { bridge } from "@nativeApp/utils/MessageBridge";

// Инициализация синхронизации
export const networkSyncListener = () => {
  // Слушатель изменения сети
  Network.addListener("networkStatusChange", async ({ connected }) => {
    if (connected) {
      sendSyncCommand();
    }
  });
  // Слушатель возвращения в приложение
  App.addListener("appStateChange", ({ isActive }: { isActive: boolean }) => {
    if (isActive) {
      sendSyncCommand();
    }
  });
};

// Отправка команды сервис-воркеру
const sendSyncCommand = () => {
  bridge.send({ type: "SYNC", sender: "client" });
};