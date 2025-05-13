// src/services/editFileService.ts
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { storageService } from '@storage/services';
import chokidar from 'chokidar';

class EditFileService {
  private watchers: Map<string, chokidar.FSWatcher> = new Map();
  private editedFiles: Set<string> = new Set();

  // async openAndEditFile(bucketName: string, fileName: string, fullFileName: string, fileVersion?: string) {
  //   try {
  //     // 1. Скачать файл с бекенда
  //     const fileData = await this.downloadFile(bucketName, fileName, fullFileName, fileVersion);

  //     // 2. Сохранить во временную директорию
  //     const tempPath = await this.saveTempFile(fileName, fileData);

  //     // 3. Открыть в LibreOffice
  //     await this.openInExternalApp(tempPath);

  //     // 4. Начать отслеживание изменений
  //     this.watchForChanges(tempPath, fileName);
  //   } catch (error) {
  //     console.error('Error editing file:', error);
  //     throw error;
  //   }
  // }
  async openFile(bucketName: string, fileName: string, fullFileName: string, fileVersion?: string) {
    try {
      // Скачиваем оригинальный файл если локальной копии нет
      // if (!(await this.localFileExists(fileName))) {
      await this.downloadFile(bucketName, fileName, fullFileName, fileVersion);
      // }

      // const localPath = await this.getLocalFilePath(fileName);
      // console.log(localPath);
      // await window.electronAPI.openPath(localPath);
      // this.editedFiles.add(fileName);
    } catch (error) {
      console.error('Error opening file:', error);
      throw error;
    }
  }

  private async downloadFile(bucketName: string, fileName: string, fullFileName: string, fileVersion?: string): Promise<void> {
    const response = await storageService.downloadFile(
      bucketName,
      fullFileName,
      fileVersion
    );

    const blob = await response.blob();
    const arrayBuffer = await blob.arrayBuffer();
    const res = await window.electronAPI.writeEditableFile(fileName, new Uint8Array(arrayBuffer));
    console.log('wriyyyx2', res);

    // await this.saveLocalFile(
    //   fileName,
    //   await this.blobToBase64(blob)
    // );
  }

  private async saveLocalFile(filename: string, data: string) {
    const path = await this.getLocalFilePath(filename);
    await Filesystem.writeFile({
      path,
      data,
      directory: Directory.Documents,
      encoding: Encoding.UTF8
    });
    console.log('Directory.Documents', Directory.Documents);
    console.log("Path: ", window.electronAPI.getAppDataPath());


  }

  private async readLocalFile(filename: string): Promise<string | Blob> {
    const path = await this.getLocalFilePath(filename);
    const file = await Filesystem.readFile({
      path,
      directory: Directory.Documents,
      encoding: Encoding.UTF8
    });
    return file.data;
  }

  private async localFileExists(filename: string): Promise<boolean> {
    try {
      const path = await this.getLocalFilePath(filename);
      await Filesystem.stat({
        path,
        directory: Directory.Documents
      });
      return true;
    } catch {
      return false;
    }
  }

  private async getLocalFilePath(filename: string): Promise<string> {
    return `documents/${filename}`;
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]); // Удаляем data URL prefix
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  private async uploadFile(filename: string, content: string) {
    const formData = new FormData();
    formData.append('file', new Blob([content]), filename);

    // await axios.post('/api/files', formData, {
    //   headers: {
    //     'Content-Type': 'multipart/form-data'
    //   }
    // });
  }

  getEditedFiles() {
    return Array.from(this.editedFiles);
  }

}

export const editFileService = new EditFileService();