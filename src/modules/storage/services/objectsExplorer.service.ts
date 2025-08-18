import { BucketFileInfo, BucketFileVersionInfo } from "@storage/models";
import { Observable } from "@share/hooks";
import { ObjectType } from "@share/policy/model";
import { ResponseResult, ResponseResultType } from "@core/api";
import { authService } from "@core/auth";
import { TagModel } from "@storage/models/tag.model";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { storageService } from "./storage.service";

export interface ExplorerFileContent {
  fullName: string;
  fileInfo?: BucketFileInfo;
  resultType: ResponseResultType;
}

export enum UiFileVersionMode {
  Page = "page",
  Modal = "modal",
}

const versionModeKey = "fileVersionMod";

class ObjectsExplorerService {
  public selectedSingleFile = new Observable<ExplorerFileContent | undefined>(undefined);
  public selectedSingleFolder = new Observable<BucketFolder | undefined>(undefined);
  public fileIsLoading = new Observable<boolean>(false);
  public showFileVersion = new Observable<boolean>(false);
  public isLoadingVersion = new Observable<boolean>(false);
  public showFileVersionModal = new Observable<boolean>(this.getVersionMod());
  public fileVersions = new Observable<BucketFileVersionInfo[] | undefined>(undefined);

  public selectSingleFolder(folder: BucketFolder) {
    this.selectedSingleFolder.set(folder);
  }

  public clearSingleFolderSelection() {
    this.selectedSingleFolder.set(undefined);
  }

  public async selectSingleFile(bucket: string, fullFileName: string) {
    try {
      this.fileIsLoading.set(true);

      this.selectedSingleFile.set({
        fullName: fullFileName,
        fileInfo: undefined,
        resultType: ResponseResultType.Success
      });

      const infoResult = await storageService.getFileInfo(bucket, fullFileName);
      this.processFileInfoData(infoResult, fullFileName);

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

    const infoResult = await storageService.getFileInfo(bucket, actualFile.fullName);
    this.processFileInfoData(infoResult, actualFile.fullName);

    if (showIndicator) {
      this.fileIsLoading.set(false);
    }
  }

  private processFileInfoData(infoResult: ResponseResult<BucketFileInfo>, fullName: string) {
    const actualFile = this.selectedSingleFile.get();
    if (!actualFile) {
      return;
    }

    if (actualFile.fullName === fullName) {
      this.updateSelectedSingleFile(
        actualFile.fullName,
        infoResult.data,
        infoResult.resultType
      );
    }

    if (!infoResult.success) {
      //
    }
  }

  public updateSelectedFileInfo(params: { tags: TagModel[] }) {
    const actualFile = this.selectedSingleFile.get();
    if (!actualFile) {
      return;
    }

    const fileInfo: BucketFileInfo = actualFile.fileInfo ? actualFile.fileInfo : {} as BucketFileInfo;
    fileInfo.tags = params.tags;

    this.updateSelectedSingleFile(actualFile.fullName, fileInfo, ResponseResultType.Success);
  }

  private updateSelectedSingleFile(fullName: string, fileInfo: BucketFileInfo | undefined, resultType: ResponseResultType) {
    this.selectedSingleFile.set({
      fullName,
      fileInfo,
      resultType
    });
    if (fileInfo) {
      authService.addObjectPolicy(fileInfo.policy, ObjectType.File);
    }
  }

  public clearSingleFileSelection() {
    this.fileIsLoading.set(false);
    this.selectedSingleFile.set(undefined);
  }

  public async getFileVersions(file: BucketFileInfo) {
    try {
      this.handelShowFileVersion(true);
      this.isLoadingVersion.set(true);
      const fileVersions = await storageService.getFileVersions(file.bucket, file.prefix);
      if (fileVersions) {
        this.fileVersions.set(fileVersions);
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
      this.getFileVersions(actualFile.fileInfo);
    }
  }

  public handelShowFileVersion(state: boolean) {
    this.showFileVersion.set(state);
  }
  public getVersionMod(): boolean {
    const stringValue = localStorage.getItem(versionModeKey);
    return stringValue === UiFileVersionMode.Modal;
  }
  public toggleShowFileVersionModal() {
    localStorage.setItem(versionModeKey, this.showFileVersionModal.get() ? UiFileVersionMode.Page : UiFileVersionMode.Modal);
    this.showFileVersionModal.set(!this.showFileVersionModal.get());
    this.showFileVersion.set(false);
  }
}

export const objectsExplorerService: ObjectsExplorerService = new ObjectsExplorerService();