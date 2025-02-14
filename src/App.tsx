import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import "./App.scss";
import { useState } from "react";

function App() {
  const [showNetworkConnectNotePanel, setShowNetworkConnectNotePanel] =
    useState<boolean>(false);
  const [isNetworkConnected, setIsNetworkConnected] = useState<boolean>(true);

  window.addEventListener("offline", () => {
    setShowNetworkConnectNotePanel(true);
    setIsNetworkConnected(false);
  });

  window.addEventListener("online", () => {
    setShowNetworkConnectNotePanel(true);
    setIsNetworkConnected(true);
    setTimeout(() => {
      setShowNetworkConnectNotePanel(false);
    }, 2000);
  });

  return (
    <div className="app">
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
