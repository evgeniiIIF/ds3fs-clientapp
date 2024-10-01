import { Observable } from "../../../share/hooks/observable";
import { BucketFileInfo } from "../models/bucketObject.model";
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
        fileInfo: undefined
      });
      const file = await storageService.getFileInfo(bucket, fullFileName);
      const actualFile = this.selectedSingleFile.get();
      if (actualFile && actualFile?.fullName === fullFileName) {
        this.selectedSingleFile.set({
          ...actualFile,
          fileInfo: file
        });
      }
    } finally {
      this.fileIsLoading.set(false);
    }
  }

  public clearSingleFileSelection() { 
    this.fileIsLoading.set(false);
    this.selectedSingleFile.set(undefined);    
  }
}

export const objectsExplorerService: ObjectsExplorerService = new ObjectsExplorerService();
