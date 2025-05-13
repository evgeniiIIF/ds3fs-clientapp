import { useNetworkStatus } from "@nativeApp/hooks/useNetworkStatus";
import { FC } from "react";
// import ReactDOM from 'react-dom';

export const NetworkStatusPanel: FC = () => {
  const { isOnline, isOpenNetworkStatusPanel } = useNetworkStatus();

  const panel = (
    <div
      className="network-status-panel"
      style={{
        position: "fixed",
        left: "0px",
        right: "0px",
        bottom: "0px",
        zIndex: 1,
        background: isOnline ? "green" : "red",
        height: isOpenNetworkStatusPanel ? "auto" : "0px",
        color: "white",
        overflow: "hidden",
        transition: "height 0.3s",
        textAlign: "center",
      }}
    >
      <h1>{isOnline ? "Онлайн" : "Офлайн"} режим</h1>
    </div>
  );
  return panel;
  // Используем React Portal для рендеринга в body
  // return ReactDOM.createPortal(panel, document.body);
};
