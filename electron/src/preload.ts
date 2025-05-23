/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable no-undef */
require("./rt/electron-rt");
import { contextBridge, ipcRenderer } from "electron";
import { ElectronApiEvent } from "./types";

contextBridge.exposeInMainWorld("electronAPI", {
  showSaveDialog: (options: Electron.SaveDialogOptions) =>
    ipcRenderer.invoke(ElectronApiEvent.showSaveDialog, options),

  writeFile: (filePath: string, data: Uint8Array) =>
    ipcRenderer.invoke(ElectronApiEvent.writeFile, filePath, data),

  generateAppDataFilePath: (bucketName: string, fullFileName: string) =>
    ipcRenderer.invoke(ElectronApiEvent.generateAppDataFilePath, bucketName, fullFileName),

  checkFileExists: (filePath: string) => {
    return ipcRenderer.invoke(ElectronApiEvent.checkFileExists, filePath);
  },

  openPath: (filePath: string) => {
    return ipcRenderer.invoke(ElectronApiEvent.openPath, filePath);
  },
});

console.log("Custom preload scripts initialized");
