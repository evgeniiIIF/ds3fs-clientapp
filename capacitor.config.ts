import type { CapacitorConfig } from "@capacitor/cli";

import { ElectronConfig } from "@capacitor-community/electron";

const config: CapacitorConfig | { electron: ElectronConfig } = {
  appId: "com.example.app",
  appName: "ds3fs-clientapp",
  webDir: "build",
  server: {
    hostname: "localhost",
    androidScheme: "http",
    scheme: "http",
  },
  // electron: {
  //   customUrlScheme: "https:",
  //   deepLinkingEnabled: true,
  //   deepLinkingCustomProtocol: "http:",
  // },
};

export default config;
