import { FC } from "react";
import { BucketFileInfo } from "../../../models/bucketObject.model";
import { storageService } from "../../../services/storage.service";

export interface IFileActionsControlProps {
  fileInfo: BucketFileInfo;
}

const FileActionsControl: FC<IFileActionsControlProps> = ({ fileInfo }) => {  
  const useFileHandle = false;

  const getSaveFilePicker = async (): Promise<FileSystemFileHandle | undefined> => {
    if (window.showSaveFilePicker) {
      const fileName = fileInfo.name;
      const opts = {
        suggestedName: fileName
      };
      return await window.showSaveFilePicker(opts);
    } else {
      return undefined;
    }
  }

  const getFileHandle = async () => {
    if (!useFileHandle) {
      return undefined;
    }
    let fileHandle: FileSystemFileHandle | undefined = undefined;
    try {
      fileHandle = await getSaveFilePicker();            
    } catch { /* empty */ }
    return fileHandle;
  }

  const handleDownloadClick = async () => {
    const fileHandle = await getFileHandle();
    const response = await storageService.downloadFile(fileInfo.bucket, fileInfo.fullName);
    const blob = await response.blob();
    if (fileHandle && fileHandle.createWritable) {
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
    } else {
      if (!blob) return;
      createDownloadElement(blob, fileInfo.fullName);
    }
  }

  const createDownloadElement = (blob: Blob | undefined, fileName: string) => {
    if (!blob) return;
    const downloadedFile = blob;
    const a = document.createElement('a');
    a.setAttribute('style', 'display: none;');
    document.body.appendChild(a);
    a.download = fileName;
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  return (
    <>
      <div onClick={() => handleDownloadClick()}>Скачать</div>
    </>
  )
}
export default FileActionsControl