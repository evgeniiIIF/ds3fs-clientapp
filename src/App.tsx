import { useEffect } from "react";
import { RouterProvider } from "react-router";
import Cookies from "universal-cookie";
import { globalService } from "@share/services/globalService";
import "./App.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { connect, disconnect, send } from "@storage/slices/notifications/notifications-action";
import { joinPaths } from "@share/helpers";
import { router } from "./router";

function App() {
  const dispatch = useAppDispatch();
  const { isConnected } = useAppSelector(state => state.notifications);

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
    if (wss_url && token) dispatch(connect(`${joinPaths([wss_url, "notifications/ws", navigator.language.toLowerCase()], true)}?token=${token}`));


    return () => {
      dispatch(disconnect());
    };
  }, [dispatch]);

  useEffect(() => {
    if (isConnected) dispatch(send(JSON.stringify({
      type: "query",
      limit: 10,
      offset: 0,
      orderBy: "createdAtSource",
    })));
  }, [isConnected, dispatch]);

  return (
    <div className="app">
      <RouterProvider router={router} />
    </div>
  );
}

export default App;
