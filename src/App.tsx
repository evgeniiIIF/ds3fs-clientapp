import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { globalService } from "@storage/services/globalService";
import { router } from "./router";
import { exploreStateService } from "./modules/storage/states/exploreState.service";
import "./App.scss";

function App() {

  const handleResize = () => {
    if (window.innerWidth) {
      globalService.updateWindowSize();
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
    </div>
  );
}

export default App;
