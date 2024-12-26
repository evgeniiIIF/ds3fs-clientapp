import { BucketFileInfo } from "@modules/models";
import { Observable } from "@share/hooks";
import { storageService } from "@modules/services/storage.service";

export interface FileVersionProps {
  bucketName: string;
  fileName: string;
}

class FileVersionService {
  public showFileVersion = new Observable<boolean>(false);
  public isLoadingVersion = new Observable<boolean>(false);
  public selectedFileVersion = new Observable<BucketFileInfo | undefined>(undefined);

  public async getFileVersion(bucketName: string, fileName: string) {
    try {
      this.isLoadingVersion.set(true);
      const file = await storageService.getFileVersion(bucketName, fileName);
      if (file) {
       this.selectedFileVersion.set(file);
      }
    } catch(error) {
      console.log('error', error);
    } finally {
      this.isLoadingVersion.set(false);
    }
  }
  public async handelSetSelectedFileVersion(file: FileVersionProps) {
    this.handelShowFileVersion(true);
    console.log('test-1', file.bucketName, file.fileName);
    this.getFileVersion(file.bucketName, file.fileName);
  }
  public handelShowFileVersion(state: boolean) {
    this.showFileVersion.set(state);
  }
}

export const fileVersionService: FileVersionService =
  new FileVersionService();
