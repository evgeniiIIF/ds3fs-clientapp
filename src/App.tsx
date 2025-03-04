import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import "./App.scss";
import { useEffect } from "react";
import { exploreStateService } from "@storage/states/exploreState.service";

function App() {

  useEffect(() => {
    exploreStateService.watchDeviceSize(window.innerWidth);
    const handleResize = () => {
      if (window.innerWidth && window.innerWidth !== 0){
        exploreStateService.watchDeviceSize(window.innerWidth);
      }
    };
    window.addEventListener('resize',() => handleResize());
    return () => {
      window.removeEventListener('resize', () => handleResize());
    };
  }, []);

  return (
    <div className="app">
      <RouterProvider router={router} />
    </div>
  );
}

export default App;
