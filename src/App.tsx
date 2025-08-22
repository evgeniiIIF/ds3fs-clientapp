import { useEffect } from "react";
import { RouterProvider } from "react-router";
import Cookies from "universal-cookie";
import { globalService } from "@share/services/globalService";
import "./App.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { connect, disconnect, send } from "@storage/slices/notifications/notifications-action";
import { joinPaths } from "@share/helpers";
import i18next from "i18next";
import { authService } from "./auth/auth.service";
import { router } from "./router";

function App() {
  const dispatch = useAppDispatch();
  const { isConnected } = useAppSelector(state => state.notifications);
  const { pageLimit } = useAppSelector(state => state.notifications.notifications);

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
    const notificationConnect = async () => {
      const wss_url = process.env.REACT_APP_TING_WSS_URL;
      const cookie = new Cookies(null, { path: "/" });
      let token: string | undefined = cookie.get("tingToken");

      if (!token) {
        await authService.loadNotificationToken();
        token = cookie.get("tingToken");
      }

      if (wss_url) {
        dispatch(connect(`${joinPaths([wss_url, "notifications/ws", i18next.language], true)}?token=${token}`));
      }
    };

    notificationConnect();


    return () => {
      dispatch(disconnect());
    };
  }, [dispatch]);

  useEffect(() => {
    if (isConnected) {
      dispatch(send(JSON.stringify({
        type: "query",
        limit: pageLimit,
        offset: 0,
        orderBy: "eventLog.createdAtSource desc",
      })));
    };
  }, [isConnected, dispatch, pageLimit]);

  return (
    <div className="app">
      <RouterProvider router={router} />
    </div>
  );
}

export default App;
