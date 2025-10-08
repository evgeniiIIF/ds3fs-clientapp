import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "@storage/slices/store";
import { NotificationProvider } from "@djem-solutions/dzyn";
import { DndProvider } from "react-dnd";
import GlobalProvider from "@storage/providers/GlobalProvider";
import { HTML5Backend } from "react-dnd-html5-backend";
import { AuthProxyService } from "./auth/authProxy.service";
import App from "./App";
import ThemeProvider from "./layout/components/ThemeProvider/ThemeProvider";
import { SettingsContextProvider } from "./modules/storage/context/SettingsContext";
import reportWebVitals from "./reportWebVitals";
import SettingsProvider from "./share/providers/SettingsProvider";
import StorageProvider from "./modules/storage/providers/StorageProvider";
import "./i18n/i18n";
import "./index.scss";


const root = createRoot(
  document.getElementById("root") as HTMLElement
);

const providers = [
  // { provider: React.StrictMode },
  { provider: SettingsContextProvider },
  { provider: ThemeProvider },
  { provider: SettingsProvider },
  { provider: StorageProvider },
  {
    provider: NotificationProvider, props: {
      apiBaseUrl: "https://dzyn.xp.team/api",
      wssBaseUrl: "wss://dzyn.xp.team/api/notifications/ws/ru",
      getNotificationToken: async () => await AuthProxyService.instance.getNotificationToken(),
    }
  },
  { provider: Provider, props: { store } },
  { provider: DndProvider, props: { backend: HTML5Backend } },
];

root.render(
  <GlobalProvider providers={providers}>
    <App />
  </GlobalProvider>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
