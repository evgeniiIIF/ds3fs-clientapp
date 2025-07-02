import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { globalService } from "@storage/services/globalService";
import "./App.scss";
import { router } from "./router";

function App() {
  const handleResize = () => {
    if (window.innerWidth) {
      globalService.updateWindowSize();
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
