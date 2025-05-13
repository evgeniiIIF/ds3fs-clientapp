/* eslint-disable no-undef */
interface Window {
  showSaveFilePicker?: (
    options?: SaveFilePickerOptions
  ) => Promise<FileSystemFileHandle>;
  electronAPI: {
    showSaveDialog: (options: Electron.SaveDialogOptions) => Promise<{
      canceled: boolean;
      filePath: string;
    }>;
    writeFile: (path: string, data: Uint8Array) => Promise<void>,
    writeEditableFile: (fileName: string, data: Uint8Array) => Promise<void>,
    openPath: (path: string) => Promise<void>;
    getAppDataPath: () => Promise<string>;
  };
}

interface SaveFilePickerOptions {
  suggestedName?: string;
  types?: Array<FilePickerAcceptType>;
  excludeAcceptAllOption?: boolean;
}

interface FilePickerAcceptType {
  description?: string;
  accept?: Record<string, string[]>;
}

interface FileSystemFileHandle {
  createWritable?: () => Promise<FileSystemWritableFileStream>;
}
