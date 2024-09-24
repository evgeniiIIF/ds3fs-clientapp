import { FC } from 'react';
import { storageService } from '../../modules/storage/services/storage.service';
import { useObservable } from '../hooks/observable.hook';
import FilesUploaderPanel from '../../modules/storage/components/FilesUploaderPanel/FilesUploaderPanel';
import './StorageProvider.scss';

export interface IStorageProviderProps {
  children: React.ReactNode;
}

export const StorageProvider: FC<IStorageProviderProps> = ({children}) => {
  const uploads = useObservable<string[]>(storageService.uploads);  

  return (
    <>
      {children}
      {uploads && uploads.length > 0 && <div className='upload-panel-wrapper scroll-panel '>
        <FilesUploaderPanel uploads={uploads}></FilesUploaderPanel>
      </div>}
    </>
  )
};

export default StorageProvider; 