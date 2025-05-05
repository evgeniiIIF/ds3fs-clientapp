import type { CapacitorConfig } from '@capacitor/cli';

import { ElectronConfig } from "@capacitor-community/electron";


const config: CapacitorConfig | { electron: ElectronConfig } = {
  appId: 'com.example.app',
  appName: 'ds3fs-clientapp',
  webDir: 'build',
  electron: {
    splashScreenImageName: 'splash.png'
  }
};

export default config;
