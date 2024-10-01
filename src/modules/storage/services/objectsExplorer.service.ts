import { Observable } from "../../../share/hooks/observable";
import { BucketFileInfo } from "../models/bucketObject.model";
import { storageService } from "./storage.service";

class ObjectsExplorerService {
  public selectedFile = new Observable<BucketFileInfo | undefined>(undefined);
  public fileIsLoading = new Observable<boolean>(false);

  public async selectFile(bucket: string, fullFileName: string) {
    try {
      this.fileIsLoading.set(true);
      this.selectedFile.set(undefined);
      const file = await storageService.getFileInfo(bucket, fullFileName);
      if (this.fileIsLoading) {
        this.selectedFile.set(file);
      }
    } finally {
      this.fileIsLoading.set(false);
    }
  }

  public clearFileSelection() { 
    this.fileIsLoading.set(false);
    this.selectedFile.set(undefined);    
  }
}

export const objectsExplorerService: ObjectsExplorerService = new ObjectsExplorerService();
