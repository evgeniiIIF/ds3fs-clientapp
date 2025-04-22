import { useState, useEffect } from "react";

export const useNetworkStatus = (): {
  isNetworkConnected: boolean;
  isOpenNetworkStatusPanel: boolean;
} => {
  const [isNetworkConnected, setIsNetworkConnected] = useState<boolean>(true);
  const [isOpenNetworkStatusPanel, setIsOpenNetworkStatusPanel] =
    useState<boolean>(false);

  useEffect(() => {
    const handleNetworkChange = () => {
      setIsOpenNetworkStatusPanel(true);
      setIsNetworkConnected(navigator.onLine);
      if (navigator.onLine) {
        setTimeout(() => setIsOpenNetworkStatusPanel(false), 2000);
      }
    };

    window.addEventListener("offline", handleNetworkChange);
    window.addEventListener("online", handleNetworkChange);

    return () => {
      window.removeEventListener("offline", handleNetworkChange);
      window.removeEventListener("online", handleNetworkChange);
    };
  }, []);

  return { isNetworkConnected, isOpenNetworkStatusPanel };
};
