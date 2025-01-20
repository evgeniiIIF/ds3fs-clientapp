import { BucketFileInfo } from "@storage/models";
import { Observable } from "@share/hooks";
import { storageService } from "./storage.service";

export interface ExplorerFileContent {
  fullName: string;
  fileInfo?: BucketFileInfo;
}

class ObjectsExplorerService {
  public selectedSingleFile = new Observable<ExplorerFileContent | undefined>(undefined);
  public fileIsLoading = new Observable<boolean>(false);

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

  public updateSelectedFileInfo(params: {tags: Record<string, string>}) {
    const actualFile = this.selectedSingleFile.get();
    if (!actualFile) {
      return;
    }

    const fileInfo: BucketFileInfo = actualFile.fileInfo? actualFile.fileInfo : {} as BucketFileInfo;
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
}

export const objectsExplorerService: ObjectsExplorerService = new ObjectsExplorerService();