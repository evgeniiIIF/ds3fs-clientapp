import type { CapacitorElectronConfig } from '@capacitor-community/electron';
import { getCapacitorElectronConfig, setupElectronDeepLinking } from '@capacitor-community/electron';
import type { MenuItemConstructorOptions } from 'electron';
import { app, MenuItem, dialog, ipcMain, shell } from 'electron';
import electronIsDev from 'electron-is-dev';
import unhandled from 'electron-unhandled';
import { autoUpdater } from 'electron-updater';

import { ElectronCapacitorApp, setupContentSecurityPolicy, setupReloadWatcher } from './setup';
import { writeFile } from 'fs/promises';
import path from 'path';
// import { exec } from 'child_process';
// eslint-disable-next-line @typescript-eslint/no-require-imports
// const { shell } = require("electron");


// Graceful handling of unhandled errors.
unhandled();

// Define our menu templates (these are optional)
const trayMenuTemplate: (MenuItemConstructorOptions | MenuItem)[] = [new MenuItem({ label: 'Quit App', role: 'quit' })];
const appMenuBarMenuTemplate: (MenuItemConstructorOptions | MenuItem)[] = [
  { role: process.platform === 'darwin' ? 'appMenu' : 'fileMenu' },
  { role: 'viewMenu' },
];

// Get Config options from capacitor.config
const capacitorFileConfig: CapacitorElectronConfig = getCapacitorElectronConfig();

// Initialize our app. You can pass menu templates into the app here.
// const myCapacitorApp = new ElectronCapacitorApp(capacitorFileConfig);
const myCapacitorApp = new ElectronCapacitorApp(capacitorFileConfig, trayMenuTemplate, appMenuBarMenuTemplate);

// If deeplinking is enabled then we will set it up here.
if (capacitorFileConfig.electron?.deepLinkingEnabled) {
  setupElectronDeepLinking(myCapacitorApp, {
    customProtocol: capacitorFileConfig.electron.deepLinkingCustomProtocol ?? 'mycapacitorapp',
  });
}

// If we are in Dev mode, use the file watcher components.
if (electronIsDev) {
  setupReloadWatcher(myCapacitorApp);
}

// Run Application
(async () => {
  // Wait for electron app to be ready.
  await app.whenReady();
  // Security - Set Content-Security-Policy based on whether or not we are in dev mode.
  setupContentSecurityPolicy(myCapacitorApp.getCustomURLScheme());
  // Initialize our app, build windows, and load content.
  await myCapacitorApp.init();
  // Check for updates if we are in a packaged app.
  autoUpdater.checkForUpdatesAndNotify();
})();

// Handle when all of our windows are close (platforms have their own expectations).
app.on('window-all-closed', function () {
  // On OS X it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// When the dock icon is clicked.
app.on('activate', async function () {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (myCapacitorApp.getMainWindow().isDestroyed()) {
    await myCapacitorApp.init();
  }
});

// Place all ipc or other electron api calls and custom functionality under this line
ipcMain.handle('show-save-dialog', (_, options) => {
  // Формируем полный путь с именем файла
  const defaultPath = path.join(
    app.getPath('downloads'),
    options.fileName || 'file'
  );

  return dialog.showSaveDialog({
    ...options,
    defaultPath,
    filters: [
      { name: 'All Files', extensions: ['*'] }
    ],
    properties: [
      'createDirectory',
      'showOverwriteConfirmation',
      'dontAddToRecent'
    ],
  });
});
ipcMain.handle('write-file', async (_, path, data) => {
  await writeFile(path, Buffer.from(data));
  return { success: true };
});

ipcMain.handle('write-editable-file', async (_, fileName, data) => {
  try {
    const docsPath = app.getPath('documents');
    const filePath = path.join(docsPath, fileName);

    // Сохраняем файл
    await writeFile(filePath, Buffer.from(data), { mode: 0o777 });
    console.log('File saved:', filePath);

    // Пытаемся открыть через Electron API
    const openResult = await shell.openPath(filePath);
    if (openResult === '') {
      console.log(`Opened via shell.openPath ${filePath}`, openResult === '');
      return { success: true };
    }

    // Fallback для Linux
    // if (process.platform === 'linux') {
    //   return new Promise((resolve) => {
    //     exec(`gio open "${filePath}"`, (error) => {
    //       if (!error) {
    //         console.log('Opened via gio');
    //         resolve({ success: true });
    //       } else {
    //         console.error('GIO failed, trying xdg-open:', error);
    //         exec(`xdg-open "${filePath}"`, (xdgError) => {
    //           resolve({
    //             success: !xdgError,
    //             error: xdgError ? xdgError.message : null
    //           });
    //         });
    //       }
    //     });
    //   });
    // }

    return { success: false, error: 'Unsupported platform' };
  } catch (error) {
    console.error('Error:', error);
    return { success: false, error: error.message };
  }
});