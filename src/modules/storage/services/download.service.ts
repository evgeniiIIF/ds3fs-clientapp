import { storageService } from "@storage/services/storage.service";
import { Observable } from "@share/hooks";

class DownloadService {
  public isLoadingDownloadFile = new Observable<boolean>(false);
  private getSaveFilePicker = async (fileName: string): Promise<
    FileSystemFileHandle | undefined
  > => {
    if (window.showSaveFilePicker) {
      const currFileName = fileName;
      const opts = {
        suggestedName: currFileName,
      };
      return await window.showSaveFilePicker(opts);
    } else {
      return undefined;
    }
  };

  private getFileHandle = async (fileName: string) => {
    let fileHandle: FileSystemFileHandle | undefined = undefined;
    try {
      fileHandle = await this.getSaveFilePicker(fileName);
    } catch {
      /* empty */
    }
    return fileHandle;
  };

  private createDownloadElement = (blob: Blob | undefined, fileName: string) => {
    if (!blob) return;
    const downloadedFile = blob;
    const a = document.createElement("a");
    a.setAttribute("style", "display: none;");
    document.body.appendChild(a);
    a.download = fileName;
    a.href = URL.createObjectURL(downloadedFile);
    a.target = "_blank";
    a.click();
    document.body.removeChild(a);
  };

  public downloadFile = async (bucketName: string, fileName: string, fullFileName: string, fileVersion?: string) => {
    this.isLoadingDownloadFile.set(true);
    const fileHandle = await this.getFileHandle(fileName);
    const response = await storageService.downloadFile(
      bucketName,
      fullFileName,
      fileVersion
    );

    if (response.status === 404) {
      this.isLoadingDownloadFile.set(false);
      return;
    }

    const blob = await response.blob();
    if (fileHandle && fileHandle.createWritable) {
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
    } else {
      if (!blob) return;
      this.createDownloadElement(blob, fileName);
    }
    this.isLoadingDownloadFile.set(false);
  };
}

export const downloadService: DownloadService = new DownloadService();
