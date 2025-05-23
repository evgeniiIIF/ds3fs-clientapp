import { Network } from "@capacitor/network";
import { useState, useEffect } from "react";

export const useNetworkStatus = (): {
  isOnline: boolean;
  isOpenNetworkStatusPanel: boolean;
} => {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isOpenNetworkStatusPanel, setIsOpenNetworkStatusPanel] =
    useState<boolean>(false);

  useEffect(() => {
    Network.getStatus().then(({ connected }) => {
      handleNetworkChange(connected);
    });
    Network.addListener("networkStatusChange", ({ connected }) => {
      handleNetworkChange(connected);
    });

    const handleNetworkChange = (isOnline: boolean) => {
      setIsOpenNetworkStatusPanel(true);
      setIsOnline(isOnline);
      if (isOnline) {
        setTimeout(() => setIsOpenNetworkStatusPanel(false), 2000);
      }
    };
  }, []);

  return { isOnline, isOpenNetworkStatusPanel };
};
