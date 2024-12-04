import { FC } from 'react';
import { useObservable } from '../hooks/observable.hook';
import FilesUploaderPanel from '../../modules/storage/components/FilesUploaderPanel/FilesUploaderPanel';
import { uploadFileService } from '../../modules/storage/services/uploadFile.service';
import { UploadFile } from '../../modules/storage/models/uploadFile';
import './StorageProvider.scss';

export interface IStorageProviderProps {
  children: React.ReactNode;
}

export const StorageProvider: FC<IStorageProviderProps> = ({ children }) => {
  const uploads = useObservable<UploadFile[]>(uploadFileService.uploads);
  const showUploadingPanel = useObservable<boolean>(uploadFileService.showUploadingPanel);

  return (
    <>
      {children}
      {showUploadingPanel && <div className='upload-panel-wrapper scroll-panel '>
        <FilesUploaderPanel uploads={uploads}></FilesUploaderPanel>
      </div>}
    </>
  )
};

export default StorageProvider; 