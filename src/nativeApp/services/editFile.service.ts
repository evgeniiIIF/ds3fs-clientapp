// src/services/editFileService.ts
import { storageService } from "@storage/services";
import chokidar from "chokidar";

class EditFileService {
  private watchers: Map<string, chokidar.FSWatcher> = new Map();

  async openFile(
    bucketName: string,
    fileName: string,
    fullFileName: string,
    fileVersion?: string
  ) {
    try {
      const { filePath } = await window.electronAPI.generateAppDataFilePath(
        bucketName,
        fullFileName
      );
      const isExists = await this.checkLocalFileExists(filePath);
      // Скачиваем оригинальный файл если локальной копии нет
      if (!isExists) {
        const blob = await this.downloadFile(
          bucketName,
          fileName,
          fullFileName,
          fileVersion
        );
        const { success, error } = await this.writeFile(filePath, blob);
      }
      const isExists2 = await this.checkLocalFileExists(filePath);
      const error = this.openPath(filePath);
    } catch (error) {
      console.error("Error opening file:", error);
      throw error;
    }
  }

  private openPath(filePath: string) {
    return window.electronAPI.openPath(filePath);
  }

  private async downloadFile(
    bucketName: string,
    fileName: string,
    fullFileName: string,
    fileVersion?: string
  ): Promise<Blob> {
    const response = await storageService.downloadFile(
      bucketName,
      fullFileName,
      fileVersion
    );
    const blob = await response.blob();
    return blob;
  }

  private async writeFile(filePath: string, blob: Blob) {
    const arrayBuffer = await blob.arrayBuffer();
    const data = new Uint8Array(arrayBuffer);
    return window.electronAPI.writeFile(filePath, data);
  }

  private async checkLocalFileExists(filePath: string): Promise<boolean> {
    return window.electronAPI.checkFileExists(filePath);
  }
}

export const editFileService = new EditFileService();
