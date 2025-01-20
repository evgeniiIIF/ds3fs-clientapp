import { FC } from "react";
import { FilesUploaderPanel } from "@storage/components";
import { UploadFile } from "@storage/models";
import { uploadFileService } from "@storage/services";
import { useObservable } from "@share/hooks";
import "./StorageProvider.scss";

export interface IStorageProviderProps {
  children: React.ReactNode;
}

export const StorageProvider: FC<IStorageProviderProps> = ({ children }) => {
  const uploads = useObservable<UploadFile[]>(uploadFileService.uploads);
  const showUploadingPanel = useObservable<boolean>(
    uploadFileService.showUploadingPanel
  );

  return (
    <>
      {children}
      {/* {showUploadingPanel && <div className='upload-panel-wrapper scroll-panel '>
        <FilesUploaderPanel uploads={uploads}></FilesUploaderPanel>
      </div>} */}
      {showUploadingPanel && (
        <FilesUploaderPanel uploads={uploads}></FilesUploaderPanel>
      )}
    </>
  );
};

export default StorageProvider;
