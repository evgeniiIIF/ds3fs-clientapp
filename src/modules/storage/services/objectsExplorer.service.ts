import { BucketFileInfo } from "@storage/models";
import { Observable } from "@share/hooks";
import { storageService } from "./storage.service";
import { UITheme } from "@share/services";

export interface ExplorerFileContent {
  fullName: string;
  fileInfo?: BucketFileInfo;
}
export enum UiFileVersionMod {
  Page = "page",
  Modal = "modal",
  Mod = "fileVersionMod",
}

class ObjectsExplorerService {
  public selectedSingleFile = new Observable<ExplorerFileContent | undefined>(undefined);
  public fileIsLoading = new Observable<boolean>(false);
  public showFileVersion = new Observable<boolean>(false);
  public isLoadingVersion = new Observable<boolean>(false);
  public showFileVersionModal = new Observable<boolean>(this.getVersionMod());
  public currentFileVersion = new Observable<BucketFileInfo[] | undefined>(undefined);

  public async selectSingleFile(bucket: string, fullFileName: string) {
    try {
      this.fileIsLoading.set(true);
      this.selectedSingleFile.set({
        fullName: fullFileName,
        fileInfo: undefined,
      });
      const file = await storageService.getFileInfo(bucket, fullFileName);
      const actualFile = this.selectedSingleFile.get();
      if (actualFile && actualFile?.fullName === fullFileName) {
        this.updateSelectedSingleFile(actualFile.fullName, file);
      }
    } finally {
      this.fileIsLoading.set(false);
    }
  }

  public async refreshSelectedFile(bucket: string, showIndicator: boolean = false) {
    const actualFile = this.selectedSingleFile.get();
    if (!actualFile) {
      return;
    }

    if (showIndicator) {
      this.fileIsLoading.set(true);
    }

    const file = await storageService.getFileInfo(bucket, actualFile.fullName);
    if (actualFile && actualFile?.fullName === file?.fullName) {
      this.updateSelectedSingleFile(actualFile.fullName, file);
    }

    if (showIndicator) {
      this.fileIsLoading.set(false);
    }
  }

  public updateSelectedFileInfo(params: { tags: Record<string, string> }) {
    const actualFile = this.selectedSingleFile.get();
    if (!actualFile) {
      return;
    }

    const fileInfo: BucketFileInfo = actualFile.fileInfo ? actualFile.fileInfo : {} as BucketFileInfo;
    fileInfo.tags = params.tags;

    this.updateSelectedSingleFile(actualFile.fullName, fileInfo);
  }

  private updateSelectedSingleFile(fullName: string, fileInfo: BucketFileInfo) {
    this.selectedSingleFile.set({
      fullName,
      fileInfo,
    });
  }

  public clearSingleFileSelection() {
    this.fileIsLoading.set(false);
    this.selectedSingleFile.set(undefined);
  }

  public async getFileVersion(file: BucketFileInfo) {
    try {
      this.handelShowFileVersion(true);
      this.isLoadingVersion.set(true);
      const version = await storageService.getFileVersion(file.bucket, file.fullName);
      if (version) {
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

  public async refreshFileVersion() {
    const actualFile = this.selectedSingleFile.get();
    if (actualFile?.fileInfo) {
      this.getFileVersion(actualFile.fileInfo);
    }
  }

  public handelShowFileVersion(state: boolean) {
    this.showFileVersion.set(state);
  }
  public getVersionMod(): boolean {
    const stringValue = localStorage.getItem(UiFileVersionMod.Mod);
    return stringValue === UiFileVersionMod.Modal;
  }
  public toggleShowFileVersionModal() {
    localStorage.setItem(UiFileVersionMod.Mod, !this.showFileVersionModal.get() ? UiFileVersionMod.Modal : UiFileVersionMod.Page);
    this.showFileVersionModal.set(!this.showFileVersionModal.get());
    this.showFileVersion.set(false);
  }
}

export const objectsExplorerService: ObjectsExplorerService = new ObjectsExplorerService();