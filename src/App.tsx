import { RouterProvider } from "react-router";
import { router } from "./router";
import "./App.scss";
import { useEffect } from "react";
import { exploreStateService } from "@storage/states/exploreState.service";
import { useNetworkStatus } from "@share/hooks/useNetworkStatus";
import { AppMessage } from "@nativeAppApi/models/MessageBridge.model";
import { messageBridge } from "@nativeAppApi/utils/MessageBridge";

// const bridge = new MessageBridge("app-channel");
const bridge = messageBridge.listen("app-channel");
const bridge2 = messageBridge.listen("second-channel");

function App() {
  const { isNetworkConnected, isOpenNetworkStatusPanel } = useNetworkStatus();

  useEffect(() => {
    exploreStateService.watchDeviceSize(window.innerWidth);
    const handleResize = () => {
      if (window.innerWidth && window.innerWidth !== 0) {
        exploreStateService.watchDeviceSize(window.innerWidth);
      }
    };
    window.addEventListener("resize", () => handleResize());
    return () => {
      window.removeEventListener("resize", () => handleResize());
    };
  }, []);

  console.log({ isNetworkConnected, isOpenNetworkStatusPanel });

  useEffect(() => {
    // Подписка на сообщения от сервис-воркера
    const handleCacheUpdate = (message: AppMessage) => {
      console.log("FRONTEND CACHE_UPDATED APP:", message);
    };

    bridge.on("CACHE_UPDATED", handleCacheUpdate);
    bridge2.on("SYNC", (e) => {
      console.log(e);
    });

    return () => {
      bridge.destroy();
    };
  }, []);

  const sendForceReload = () => {
    console.log("sendForceReload");

    bridge.send({
      type: "FORCE_RELOAD",
      sender: "client",
      payload: {
        data: "Data from Client App",
      },
    });
  };

  const sendBridge2 = () => {
    console.log("sendBridge2");
    bridge2.send({
      type: "SYNC",
    });
  };

  return (
    <div className="app">
      <RouterProvider router={router} />
      <button onClick={sendForceReload} style={{ padding: "20px" }}>
        Обновить кэш
      </button>
      <button onClick={sendBridge2} style={{ padding: "20px" }}>
        sendBridge2
      </button>
      <div
        className="network-status-pane"
        style={{
          background: isNetworkConnected ? "green" : "red",
          height: isOpenNetworkStatusPanel ? "auto" : "0px",
          color: "white",
        }}
      >
        <h1>{isNetworkConnected ? "Онлайн" : "Офлайн"} режим</h1>
      </div>
    </div>
  );
}

export default App;
