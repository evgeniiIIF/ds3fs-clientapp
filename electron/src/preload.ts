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
  writeFile: (path: string, data: Uint8Array) => 
    ipcRenderer.invoke('write-file', path, data),
  writeEditableFile: (fileName: string, data: Uint8Array) => 
    ipcRenderer.invoke('write-editable-file',fileName, data)
});

console.log("Custom preload scripts initialized");