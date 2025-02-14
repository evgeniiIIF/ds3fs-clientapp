import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import "./App.scss";
import { useState, useEffect } from "react";

// Глобальная переменная для хранения события beforeinstallprompt
let deferredPromptGlobal: any = null;

// Глобальный обработчик события beforeinstallprompt
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPromptGlobal = e; // Сохраняем событие в глобальной переменной
});

function App() {
  const [showNetworkConnectNotePanel, setShowNetworkConnectNotePanel] =
    useState<boolean>(false);
  const [isNetworkConnected, setIsNetworkConnected] = useState<boolean>(true);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallButton, setShowInstallButton] = useState<boolean>(false);

  useEffect(() => {
    // Обработка событий онлайн/офлайн
    const handleNetworkChange = () => {
      setShowNetworkConnectNotePanel(true);
      setIsNetworkConnected(navigator.onLine);
      if (navigator.onLine) {
        setTimeout(() => setShowNetworkConnectNotePanel(false), 2000);
      }
    };

    window.addEventListener("offline", handleNetworkChange);
    window.addEventListener("online", handleNetworkChange);

    // Проверка, установлено ли приложение
    const checkIfAppIsInstalled = () => {
      const isStandalone = window.matchMedia(
        "(display-mode: standalone)"
      ).matches;
      if (isStandalone) {
        setShowInstallButton(false); // Скрываем кнопку, если приложение уже установлено
      }
    };

    checkIfAppIsInstalled();

    // Обработка события успешной установки
    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setShowInstallButton(false); // Скрываем кнопку после установки
    };

    window.addEventListener("appinstalled", handleAppInstalled);

    // Проверяем, есть ли сохранённое событие beforeinstallprompt
    if (deferredPromptGlobal) {
      setDeferredPrompt(deferredPromptGlobal);
      setShowInstallButton(true);
    }

    // Очистка событий при размонтировании компонента
    return () => {
      window.removeEventListener("offline", handleNetworkChange);
      window.removeEventListener("online", handleNetworkChange);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = () => {
    if (deferredPrompt) {
      // Показываем подсказку установки
      deferredPrompt.prompt();

      // Ждём ответа пользователя
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === "accepted") {
          console.log("Пользователь согласился на установку");
        } else {
          console.log("Пользователь отказался от установки");
        }
        setDeferredPrompt(null); // Сбрасываем событие
        setShowInstallButton(false); // Скрываем кнопку
      });
    }
  };

  return (
    <div className="app">
      {showInstallButton && (
        <button
          onClick={handleInstallClick}
          style={{
            width:"100%",
            padding: "10px",
            background: "blue",
            color: "white",
            border: "none",
            cursor: "pointer",
          }}
        >
          Установить приложение
        </button>
      )}
      <RouterProvider router={router} />
      {showNetworkConnectNotePanel && (
        <div
          className="some"
          style={{
            background: isNetworkConnected ? "green" : "red",
            position: "fixed",
            left: 0,
            bottom: 0,
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <h1>
            {isNetworkConnected
              ? "Соединение восстановлено"
              : "Вы в офлайн режиме"}
          </h1>
        </div>
      )}
    </div>
  );
}

export default App;
