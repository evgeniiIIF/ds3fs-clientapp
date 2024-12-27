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
  public currentFileVersion = new Observable<BucketFileInfo[] | undefined>(undefined);

  public async getFileVersion(bucketName: string, fileName: string) {
    try {
      this.handelShowFileVersion(true);
      this.isLoadingVersion.set(true);
      const file = await storageService.getFileInfo(bucketName, fileName);
      const version = await storageService.getFileVersion(bucketName, fileName);
      if (file) {
        console.log('info', file);
       this.selectedFileVersion.set(file);
      }
      if (version) {
        console.log('versions', version);
        this.currentFileVersion.set(version);
        console.log('version', this.currentFileVersion.get());
      }
    } catch(error) {
      console.log('error', error);
      this.handelShowFileVersion(false);
    } finally {
      this.isLoadingVersion.set(false);
    }
  }
  public async handelSetSelectedFileVersion(file: FileVersionProps) {
    this.getFileVersion(file.bucketName, file.fileName);
  }
  public handelShowFileVersion(state: boolean) {
    this.showFileVersion.set(state);
  }
}

export const fileVersionService: FileVersionService =
  new FileVersionService();
