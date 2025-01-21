import { BucketFileInfo } from "@storage/models";
import { Observable } from "@share/hooks";
import { storageService } from "@storage/services/storage.service";


class FileVersionService {
  public showFileVersion = new Observable<boolean>(false);
  public isLoadingVersion = new Observable<boolean>(false);
  public isModalView = new Observable<boolean>(false);
  public selectedFileVersion = new Observable<BucketFileInfo | undefined>(undefined);
  public currentFileVersion = new Observable<BucketFileInfo[] | undefined>(undefined);

  public async getFileVersion(file: BucketFileInfo) {
    try {
      this.handelShowFileVersion(true);
      this.isLoadingVersion.set(true);
      const version = await storageService.getFileVersion(file.bucket, file.name);
      if (version) {
        this.selectedFileVersion.set(file);
        this.currentFileVersion.set(version);
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log("error", error);
      this.handelShowFileVersion(false);
    } finally {
      this.isLoadingVersion.set(false);
    }
  }

  public async handelSetSelectedFileVersion(file: BucketFileInfo) {
    this.getFileVersion(file);
  }

  public handelShowFileVersion(state: boolean) {
    this.showFileVersion.set(state);
  }
  public toggleModalView() {
    this.isModalView.set(!this.isModalView.get());
  }
}

export const fileVersionService: FileVersionService = new FileVersionService();
