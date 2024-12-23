import { FilesUploaderPanel } from "@modules/components";
import { UploadFile } from "@modules/models";
import { uploadFileService } from "@modules/services";
import { useObservable } from "@share/hooks";
import { FC } from "react";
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
