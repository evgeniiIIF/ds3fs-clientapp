/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable no-undef */
require("./rt/electron-rt");
import { contextBridge, ipcRenderer } from "electron";

// declare global {
//   interface Window {
//     electronAPI: {
//       showSaveDialog: (options: Electron.SaveDialogOptions) => Promise<Electron.SaveDialogReturnValue>;
//     };
//   }
// }

contextBridge.exposeInMainWorld('electronAPI', {
  showSaveDialog: (options: Electron.SaveDialogOptions) =>
    ipcRenderer.invoke('show-save-dialog', options),

  writeFile: (filePath: string, data: Uint8Array) =>
    ipcRenderer.invoke('write-file', filePath, data),

  writeEditableFile: (fileName: string, data: Uint8Array) =>
    ipcRenderer.invoke('write-editable-file', fileName, data),

  generateAppDataFilePath: (bucketName: string, fullFileName: string) =>
    ipcRenderer.invoke('generate-app-data-file-path', bucketName, fullFileName),

  checkFileExists: (filePath: string) => {
    return ipcRenderer.invoke('check-file-exists', filePath);
  },

  openPath: (filePath: string) => {
    return ipcRenderer.invoke('open-path', filePath);
  }
});

console.log("Custom preload scripts initialized");