import { FC, useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useParams } from 'react-router';
import BucketObjectsControl from '../BucketObjectsControl/BucketObjectsControl';
import { bucketObjectsLoaderService } from '../../services/bucketObjectsLoader.service';
import { MDBBtn } from 'mdb-react-ui-kit';
import { BucketFileModel, BucketFolderModel, BucketObjectModel, BucketObjectType } from '../../models/bucketObject.model';
import FoldersBreadcrumbsControl from '../FoldersBreadcrumbsControl/FoldersBreadcrumbsControl';
import { BucketTree, BucketTreeFolder, createBucketTreeFile, createBucketTreeFolder, mergeFolders } from '../../models/bucketTree.model';
import BucketObjectsTreeControl from '../BucketObjectsTreeControl/BucketObjectsTreeControl';
import { storageService } from '../../services/storage.service';
import './BucketObjects.scss';
import { FilesUploadButton } from '../FilesUploadButton/FilesUploadButton';

export interface IBucketObjectsProps {}

export const BucketObjects: FC<IBucketObjectsProps> = () => {  
  const { bucketId = '' } = useParams();
  const location = useLocation();

  const initTree = (): BucketTree => {
    return {
      prefix: '',
      name: '',
      files: [],
      folders: []
    }
  }
  
  const [bucketTree, setBucketTree] = useState<BucketTree>(initTree());
  const [selectedFolder, setSelectedFolder] = useState<BucketTreeFolder | null>(null);

  const [objects, setObjects] = useState<BucketObjectModel[] | null>([]);
  const [prefix, setPrefix] = useState<string>("");
  const loading = useRef<boolean>(false);

  const loadBucketObjects = async (bucketId: string, prefix: string) => {
    try {
      bucketObjectsLoaderService.listObjects(bucketId, prefix, false, '', setObjects, loading);
    } catch (err) {
      console.log("Error in list objects", err)
    }
  };

  useEffect(() => {
    if (!objects) {
      return;
    }

    const folders = objects.filter(t => t.type === BucketObjectType.Folder).map(t => createBucketTreeFolder(t as BucketFolderModel));
    const files = objects.filter(t => t.type === BucketObjectType.File).map(t => createBucketTreeFile(t as BucketFileModel));

    if (!selectedFolder) {
      setBucketTree((prev: BucketTree) => {
        const lBucketTree: BucketTree = {
          ...prev,
          folders: [...mergeFolders(prev.folders, folders)],
          files: files
        }
        return lBucketTree;
      });
    } else {
      setBucketTree((prev: BucketTree) => {
        selectedFolder.folders = [...mergeFolders(selectedFolder.folders, folders)];
        selectedFolder.files = [...files];
        return {...prev};
      });
    }
  }, [objects]);

  const getBucketInnerPath = useCallback((bucketId: string): string[] => {
    const pathname = location.pathname;
    const searchBucketString = `/${bucketId}/`;
    const index = pathname.indexOf(`${searchBucketString}`);
    const path = index > -1 ? pathname.substring(index + searchBucketString.length, pathname.length) : '';
    return path ? path.split('/') : [];
  }, [location]);

  useEffect(() => {
    if (bucketId) {      
      // const innerPath = getBucketInnerPath(bucketId);      
      loadBucketObjects(bucketId, prefix);
    }
  }, [bucketId, prefix, getBucketInnerPath]);
  
  const refresh = () => {    
    loadBucketObjects(bucketId, prefix);    
  }

  const handleFolderClick = (folder: BucketTreeFolder | null) => {
    setSelectedFolder(folder);
    setPrefix(folder?.prefix ?? '');
  }

  const uploadRef = useRef<HTMLInputElement | null>(null)

  const uploadFile = () => {
    if (uploadRef.current) {
      uploadRef.current.click();
    }
  }  

  const uploadFiles = () => {
    if (uploadRef.current) {
      const files = uploadRef.current.files ?? [];

      if (files.length === 0) {
        return;
      }

      storageService.setUploadingPanelState(true);

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        storageService.uploadFile(bucketId,
          selectedFolder?.prefix ?? '',
          file,
          () => { refresh(); },
          () => { }
        );
      }
    }
  }
  
  return <>
    <div style={{display: 'flex', flexDirection: 'row'}}>
      <div>
        <BucketObjectsTreeControl treeCaption={bucketId ?? ''} bucketTree={bucketTree} selectedFolder={selectedFolder} onFolderClick={handleFolderClick}></BucketObjectsTreeControl>
      </div>
      <div style={{display: 'flex', flexDirection: 'column'}}>
        <div style={{padding: '4px', margin: '4px', border: '1px solid #ccc', display: 'flex', flexDirection: 'row'}}>
          <MDBBtn className='margin-button-files-panel' onClick={() => refresh()}>Обновить</MDBBtn>
          <MDBBtn className='margin-button-files-panel'>Создать папку</MDBBtn>
          <MDBBtn className='margin-button-files-panel' onClick={() => uploadFile()}>Загрузить файл</MDBBtn>
          <input hidden type="file" multiple ref={uploadRef} onChange={uploadFiles} />
          <FilesUploadButton style={{marginLeft: '8px'}} />
        </div>    
        <FoldersBreadcrumbsControl bucketTree={bucketTree} selectedFolder={selectedFolder} onFolderClick={handleFolderClick} />
        <BucketObjectsControl folder={selectedFolder ? selectedFolder : bucketTree} onFolderClick={handleFolderClick}></BucketObjectsControl>
      </div>
    </div>
  </>;
};
