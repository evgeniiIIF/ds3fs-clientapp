import { RouterProvider } from "react-router";
import "./App.scss";
import { useEffect } from "react";
import { exploreStateService } from "@storage/states/exploreState.service";
import { useNetworkStatus } from "@share/hooks/useNetworkStatus";
import { router } from "./router";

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

  return (
    <div className="app">
      <RouterProvider router={router} />
      <div
        className="network-status-panel"
        style={{
          background: isNetworkConnected ? "green" : "red",
          height: isOpenNetworkStatusPanel ? "auto" : "0px",
          color: "white",
          overflow: "hidden",
          transition: "all .3",
          textAlign: "center",
        }}
      >
        <h1>{isNetworkConnected ? "Онлайн" : "Офлайн"} режим</h1>
      </div>
    </div>
  );
}

export default App;
