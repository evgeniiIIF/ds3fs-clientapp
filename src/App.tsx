import { RouterProvider } from "react-router";
import { router } from "./router";
import "./App.scss";
import { useEffect } from "react";
import { exploreStateService } from "@storage/states/exploreState.service";
import { useNetworkStatus } from "@share/hooks/useNetworkStatus";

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

  return (
    <div className="app">
      <RouterProvider router={router} />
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
