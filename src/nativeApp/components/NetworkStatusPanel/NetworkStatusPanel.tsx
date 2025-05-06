import { useNetworkStatus } from "@nativeApp/hooks/useNetworkStatus";
import { FC } from "react";

export const NetworkStatusPanel: FC = () => {
  const { isOnline, isOpenNetworkStatusPanel } = useNetworkStatus();

  return (
    <div
      className="network-status-panel"
      style={{
        background: isOnline ? "green" : "red",
        height: isOpenNetworkStatusPanel ? "auto" : "0px",
        color: "white",
        overflow: "hidden",
        transition: "all 0.3s",
        textAlign: "center",
        flex: `0 0 ${isOpenNetworkStatusPanel ? "auto" : "0px"}`
      }}
    >
      <h1>{isOnline ? "Онлайн" : "Офлайн"} режим</h1>
    </div>
  );
};
