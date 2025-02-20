import { useState, useEffect } from "react";

export const useNetworkStatus = (): {
  isNetworkConnected: boolean;
  showNetworkConnectNotePanel: boolean;
} => {
  const [isNetworkConnected, setIsNetworkConnected] = useState<boolean>(true);
  const [showNetworkConnectNotePanel, setShowNetworkConnectNotePanel] =
    useState<boolean>(false);

  useEffect(() => {
    const handleNetworkChange = () => {
      setShowNetworkConnectNotePanel(true);
      setIsNetworkConnected(navigator.onLine);
      if (navigator.onLine) {
        setTimeout(() => setShowNetworkConnectNotePanel(false), 2000);
      }
    };

    window.addEventListener("offline", handleNetworkChange);
    window.addEventListener("online", handleNetworkChange);

    return () => {
      window.removeEventListener("offline", handleNetworkChange);
      window.removeEventListener("online", handleNetworkChange);
    };
  }, []);

  return { isNetworkConnected, showNetworkConnectNotePanel };
};
