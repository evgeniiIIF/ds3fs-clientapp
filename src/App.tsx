import { useEffect } from "react";
import { RouterProvider } from "react-router";
import Cookies from "universal-cookie";
import { globalService } from "@share/services/globalService";
import "./App.scss";
import { joinPaths } from "@share/helpers";
import i18next from "i18next";
import { connect, disconnect, getItems, useNotificationDispatch, useNotificationSelector } from "@djem-solutions/dzyn";
import { authService } from "./auth/auth.service";
import { router } from "./router";
import { useAppSelector } from "@storage/slices/store";

function App() {
  const dispatch = useNotificationDispatch();

  /* Redux state test */
  const NotificationState = useNotificationSelector(state => state);
  const FileState = useAppSelector(state => state);
  console.log({ NotificationState, FileState });
  /* /Redux state test */

  const { isConnected } = useNotificationSelector(state => state.notifications);
  const { pageLimit } = useNotificationSelector(state => state.notifications.notifications);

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
      dispatch(getItems({
        limit: pageLimit,
        offset: 0,
        orderBy: "eventLog.createdAtSource desc",
      }));
    };
  }, [isConnected, dispatch, pageLimit]);

  return (
    <div className="app">
      <RouterProvider router={router} />
    </div>
  );
}

export default App;
