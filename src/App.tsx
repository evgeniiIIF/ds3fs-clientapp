import { RouterProvider } from "react-router-dom";
import { useInstallApp } from "@share/hooks/useInstallApp";
import { useNetworkStatus } from "@share/hooks/useNetworkStatus";
import { router } from "./router";
import "./App.scss";
import { useMediaQueries } from "@share/hooks/useMediaQueries";
import { useObservable } from "@share/hooks";
import { isNetworkConnectedObservable } from "@share/providers";

function App() {
  const { showInstallButton, handleInstallClick } = useInstallApp();
  const isNetworkConnected = useObservable(isNetworkConnectedObservable);

  const { showNetworkConnectNotePanel } =
    useNetworkStatus();
  const { isMobile, isTablet, isDesktop } = useMediaQueries();
  
  return (
    <div className="app">
      {showInstallButton && (
        <button
          onClick={handleInstallClick}
          style={{
            width: "100%",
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
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          fontSize: "29px",
          border: "1px solid black",
          padding: "8px",
        }}
      >
        {isMobile && <p>Мобильное</p>}
        {isTablet && <p>Планшет</p>}
        {isDesktop && <p>Десктоп</p>}
      </div>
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
