import React from "react";
import ReactDOM from "react-dom/client";
import { initNetworkSync } from "@nativeApp/listeners/network-sync";
import App from "./App";
import ThemeProvider from "./layout/components/ThemeProvider/ThemeProvider";
import { SettingsContextProvider } from "./modules/storage/context/SettingsContext";
import reportWebVitals from "./reportWebVitals";
import SettingsProvider from "./share/providers/SettingsProvider";
import StorageProvider from "./modules/storage/providers/StorageProvider";
import * as serviceWorkerRegistration from "./serviceWorkerRegistration";
import "./i18n/i18n";
import "./index.scss";
import { bridge } from "@nativeApp/utils/MessageBridge";
import { keyCloakService } from "./auth/keyCloak.service";

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);
root.render(
  // <React.StrictMode>
  <SettingsContextProvider>
    <ThemeProvider>
      <SettingsProvider>
        <StorageProvider>
          <App />
        </StorageProvider>
      </SettingsProvider>
    </ThemeProvider>
  </SettingsContextProvider>
  // </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
serviceWorkerRegistration.register();
initNetworkSync();
bridge.on("UPDATE_TOKEN", async (message) => {

  console.log(message);

  await keyCloakService.checkAuth();
  const newToken = keyCloakService.token;

  console.log(newToken);
  bridge.send({ type: "TOKEN_IS_UPDATED", payload: newToken });

});