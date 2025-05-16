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
    writeFile: (filePath: string, data: Uint8Array) => Promise<{
      success: boolean;
      error: string
    }>,
    writeEditableFile: (fileName: string, data: Uint8Array) => Promise<void>,
    openPath: (path: string) => Promise<void>;
    getAppDataPath: () => Promise<string>;
    generateAppDataFilePath: (bucketName: string, fullFileName: string) => Promise<{
      filePath: string
    }>;
    checkFileExists: (filePath: string) => Promise<boolean>;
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
