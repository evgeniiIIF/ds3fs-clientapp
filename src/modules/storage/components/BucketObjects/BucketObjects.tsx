import { FC, useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useParams } from 'react-router';
import BucketObjectsControl from '../BucketObjectsControl/BucketObjectsControl';
import { bucketObjectsLoaderService } from '../../services/bucketObjectsLoader.service';
import { MDBBtn } from 'mdb-react-ui-kit';
import { BucketContainer, BucketFileModel, BucketFolderModel } from '../../models/bucketObject.model';
import FoldersBreadcrumbsControl from '../FoldersBreadcrumbsControl/FoldersBreadcrumbsControl';
import { BucketTree, BucketTreeFile, BucketTreeFolder, createBucketTreeFile, createBucketTreeFolder, mergeFolders } from '../../models/bucketTree.model';
import BucketObjectsTreeControl from '../BucketObjectsTreeControl/BucketObjectsTreeControl';
import { storageService } from '../../services/storage.service';
import { FilesUploadButton } from '../FilesUploadButton/FilesUploadButton';
import CreateFolderDialog from '../Dialogs/CreateFolderDialog/CreateFolderDialog';
import SelectedFilePanel from "../SelectedFilePanel/SelectedFilePanel";
import { uploadFileService } from '../../services/uploadFile.service';
import './BucketObjects.scss';
import { objectsExplorerService } from '../../services/objectsExplorer.service';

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

  const [objects, setObjects] = useState<BucketContainer | null>(null);
  const [prefix, setPrefix] = useState<string>("");
  const loading = useRef<boolean>(false);

  const loadBucketObjects = async (bucketId: string, prefix: string) => {
    try {
      if (loading.current) {
        return;
      }
      loading.current = true;
      const objects = await bucketObjectsLoaderService.listObjects2(bucketId, prefix, false, '');
      setObjects(objects);
    } catch (err) {
      console.log("Error in list objects", err)
    } finally {
      loading.current = false;
    }
  };

  const updateTreeWithObjects = (folders: BucketTreeFolder[], files: BucketTreeFile[]) => {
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
  }

  useEffect(() => {
    if (!objects) {
      return;
    }

    const folders = objects.folders.map(t => createBucketTreeFolder(t as BucketFolderModel));
    const files = objects.files.map(t => createBucketTreeFile(t as BucketFileModel));

    updateTreeWithObjects(folders, files);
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
    objectsExplorerService.clearFileSelection();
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

      uploadFileService.setUploadingPanelState(true);

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        uploadFileService.uploadFile(bucketId,
          selectedFolder?.prefix ?? '',
          file,
          () => { refresh(); },
          () => { }
        );
      }
    }
  }

  const deleteFiles = async () => {
    await storageService.removeObjects(bucketId, selectedFiles.map(t => `${selectedFolder?.prefix ?? ''}${t.name}`));
    refresh();
  }

  const handleCloseCreateFolderDialog = (name: string) => {
    setIsOpenCreateFolderDialog(false);
    if (name) {
      const parentFolder = selectedFolder ? selectedFolder : bucketTree;
      const item = {
        name: name,
        prefix: `${parentFolder.prefix}${name}/`,
        folders: [],
        files: []
      };
      updateTreeWithObjects([...parentFolder.folders, item], [...parentFolder.files]);
    }
  }

  useEffect(() => {
    setSelectedFiles([]);
  }, [selectedFolder])

  const [selectedFiles, setSelectedFiles] = useState<BucketTreeFile[]>([]);
  const handleSelectedFile = (data: {file: BucketTreeFile, value: boolean}[]) => {
    for (let i = 0; i < data.length; i++) {
      const file = data[i].file;
      const value = data[i].value;

      setSelectedFiles((prev) => {
        const exist = prev.find(t => t.etag === file.etag);
        if (exist && !value) {
          return [...prev.filter(t => t.etag !== file.etag)];
        } else if (!exist && value) {
          return [...prev, file];
        }
        return [...prev];
      });
    }
  }

  const getParentFolder = (): string => {
    return selectedFolder ? selectedFolder.prefix : 'Корневая папка';
  }

  const [isOpenCreateFolderDialog, setIsOpenCreateFolderDialog] = useState(false)
  
  return <>
    <div className="mi-bucket__page" style={{display: 'flex', flexDirection: 'row'}}>
      <div>
        <BucketObjectsTreeControl treeCaption={bucketId ?? ''} bucketTree={bucketTree} selectedFolder={selectedFolder} onFolderClick={handleFolderClick}></BucketObjectsTreeControl>
      </div>
      <div style={{display: 'flex', flexDirection: 'column'}}>
        <div style={{padding: '4px', margin: '4px', border: '1px solid #ccc', display: 'flex', flexDirection: 'row'}}>
          <MDBBtn color='danger' className='margin-button-files-panel' onClick={() => deleteFiles()}>Удалить</MDBBtn>
          <MDBBtn className='margin-button-files-panel' onClick={() => refresh()}>Обновить</MDBBtn>
          <MDBBtn className='margin-button-files-panel' onClick={() => setIsOpenCreateFolderDialog(true)}>Создать папку</MDBBtn>
          <MDBBtn className='margin-button-files-panel' onClick={() => uploadFile()}>Загрузить файл</MDBBtn>
          <input hidden type="file" multiple ref={uploadRef} onChange={uploadFiles} />
          <FilesUploadButton style={{marginLeft: '8px'}} />
        </div>    
        <FoldersBreadcrumbsControl bucketTree={bucketTree} selectedFolder={selectedFolder} onFolderClick={handleFolderClick} />
        <BucketObjectsControl
          bucketName={bucketId}
          onFileSelectionChanged={handleSelectedFile}
          folder={selectedFolder ? selectedFolder : bucketTree}
          onFolderClick={handleFolderClick}
        />
      </div>
      <SelectedFilePanel></SelectedFilePanel>
    </div>
    <CreateFolderDialog isOpen={isOpenCreateFolderDialog} parent={getParentFolder()} onClose={handleCloseCreateFolderDialog}></CreateFolderDialog>
  </>;
};
