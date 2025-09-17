import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { globalService } from "@share/services/globalService";
import "./App.scss";
import { getItems, useNotificationDispatch, useNotificationSelector } from "@djem-solutions/dzyn";
import { router } from "./router";

function App() {
  const dispatch = useNotificationDispatch();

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
