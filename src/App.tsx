import { useEffect } from "react";
import { RouterProvider } from "react-router";
import Cookies from "universal-cookie";
import { globalService } from "@share/services/globalService";
import "./App.scss";
import { useAppDispatch } from "@storage/slices/store";
import { connect, disconnect } from "@storage/slices/notifications/notifications-action";
import { joinPaths } from "@share/helpers";
import { router } from "./router";

function App() {
  const dispatch = useAppDispatch();
  // const [, i18n] = useTransition();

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

  useEffect(() => {
    const wss_url = process.env.REACT_APP_TING_WSS_URL;
    const cookie = new Cookies(null, { path: "/" });
    const token: string | undefined = cookie.get("tingToken");
    if (wss_url) dispatch(connect(`${joinPaths([wss_url, "notifications/wss", navigator.language])}?token=${token}`));

    return () => {
      dispatch(disconnect());
    };
  }, [dispatch]);

  return (
    <div className="app">
      <RouterProvider router={router} />
    </div>
  );
}

export default App;
