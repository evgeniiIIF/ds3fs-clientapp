import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { NetworkStatusPanel } from "@nativeApp/components/NetworkStatusPanel/NetworkStatusPanel";
import { router } from "./router";
import { exploreStateService } from "./modules/storage/states/exploreState.service";
import "./App.scss";

function App() {

  const handleResize = () => {
    if (window.innerWidth) {
      exploreStateService.watchDeviceSize(window.innerWidth);
    }
  };

  useEffect(() => {
    window.addEventListener("resize", () => handleResize());
    handleResize();
    return () => {
      window.removeEventListener("resize", () => handleResize());
    };
  }, []);

  return (
    <div className="app">
      <RouterProvider router={router} />
      <NetworkStatusPanel />
    </div>
  );
}

export default App;
