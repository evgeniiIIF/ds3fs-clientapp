import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.example.app",
  appName: "ds3fs-clientapp",
  webDir: "build",
  server: {
    url: "http://djemsolutions.com:11754", // Прокси для всех платформ
    cleartext: true, // Разрешить HTTP
  },
};

export default config;
