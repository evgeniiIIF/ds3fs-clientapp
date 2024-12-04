import { FC, useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useParams } from 'react-router';
import BucketObjectsControl from '../BucketObjectsControl/BucketObjectsControl';
import { bucketObjectsLoaderService } from '../../services/bucketObjectsLoader.service';
import { MDBBtn } from 'mdb-react-ui-kit';
import { BucketFileModel, BucketFolderModel } from '../../models/bucketObject.model';
import FoldersBreadcrumbsControl from '../FoldersBreadcrumbsControl/FoldersBreadcrumbsControl';
import { BucketTree, BucketTreeFile, BucketTreeFolder, createBucketTreeFile, createBucketTreeFolder, mergeFolders } from '../../models/bucketTree.model';
import BucketObjectsTreeControl from '../BucketObjectsTreeControl/BucketObjectsTreeControl';
import { storageService } from '../../services/storage.service';
import { FilesUploadButton } from '../FilesUploadButton/FilesUploadButton';
import CreateFolderDialog from '../Dialogs/CreateFolderDialog/CreateFolderDialog';
import SelectedFilePanel from "../SelectedFilePanel/SelectedFilePanel";
import { uploadFileService } from '../../services/uploadFile.service';
import { ExplorerFileContent, objectsExplorerService } from '../../services/objectsExplorer.service';
import { useObservable } from '../../../../share/hooks/observable.hook';
import { getFileNameByPrefix } from '../../../../share/helpers/fileNames.helper';
import './BucketObjects.scss';

export type IBucketObjectsProps = object;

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
  
  const [prefix, setPrefix] = useState<string>("");
  const loading = useRef<boolean>(false);

  const [isOpenCreateFolderDialog, setIsOpenCreateFolderDialog] = useState(false);
  const selectedSingleFile = useObservable<ExplorerFileContent | undefined>(objectsExplorerService.selectedSingleFile);  

  const [selectedFiles, setSelectedFiles] = useState<BucketTreeFile[]>([]);

  const updateTreeWithObjects = useCallback((folders: BucketTreeFolder[], files: BucketTreeFile[]) => {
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
        return { ...prev };
      });
    }
  }, [selectedFolder]);

  const loadBucketObjects = useCallback(async (bucketId: string, prefix: string) => {
    try {
      if (loading.current) {
        return;
      }
      loading.current = true;
      const objects = await bucketObjectsLoaderService.listObjects2(bucketId, prefix, false, '');

      const folders = objects.folders.map(t => createBucketTreeFolder(t as BucketFolderModel));
      const files = objects.files.map(t => createBucketTreeFile(t as BucketFileModel));
  
      updateTreeWithObjects(folders, files);      
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Error in list objects", err)
    } finally {
      loading.current = false;
    }
  }, [updateTreeWithObjects]);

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
  }, [bucketId, prefix, getBucketInnerPath, loadBucketObjects]);
  
  const refresh = async () => {    
    await loadBucketObjects(bucketId, prefix);    
  }

  const handleFolderClick = (folder: BucketTreeFolder | null) => {
    setSelectedFolder(folder);
    setPrefix(folder?.prefix ?? '');
  }

  const handleSingleFileClick = (fileFullName: string) => {
    objectsExplorerService.selectSingleFile(bucketId, fileFullName);
  }

  const uploadRef = useRef<HTMLInputElement | null>(null)

  const uploadFile = () => {
    if (uploadRef.current) {
      uploadRef.current.click();
    }
  }  

  const uploadFiles = () => {
    if (uploadRef.current) {
      const selectedFiles = uploadRef.current.files ?? [];

      const files: File[] = [];
      for (let i = 0; i < selectedFiles.length; i++) {
        files.push(selectedFiles[i]);
      }

      if (!files.length) {
        return;
      }

      uploadFileService.setUploadingPanelState(true);

      uploadFileService.uploadFiles(bucketId,
        selectedFolder?.prefix ?? '',
        files,
        (prefix: string, fileName: string) => {
          // ToDo: сделать не после каждого файла.
          refresh();
        },
        () => {
          refresh();
        }
      );
    }
  }

  const deleteFiles = async () => {
    await storageService.removeObjects(bucketId, selectedFiles.map(t => `${selectedFolder?.prefix ?? ''}${t.name}`));    
    await refresh();
    setSelectedFiles([]);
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
    objectsExplorerService.clearSingleFileSelection();
  }, [selectedFolder])  
  
  useEffect(() => {
    const folder = selectedFolder ? selectedFolder : bucketTree;
    if (selectedSingleFile && !folder.files.find(t => t.prefix === selectedSingleFile?.fullName)) {
      objectsExplorerService.clearSingleFileSelection();
    }
  }, [bucketTree, selectedFolder, selectedSingleFile])
  
  const handleFileSelectionChanged = (data: {file: BucketTreeFile, value: boolean}[]) => {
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
  
  return <>
    <div className="mi-bucket__page" style={{ display: 'flex', flexDirection: 'row' }}>
      <div>
        <BucketObjectsTreeControl treeCaption={bucketId ?? ''} bucketTree={bucketTree} selectedFolder={selectedFolder} onFolderClick={handleFolderClick}></BucketObjectsTreeControl>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '4px', margin: '4px', border: '1px solid #ccc', display: 'flex', flexDirection: 'row' }}>
          <MDBBtn color='danger' className='margin-button-files-panel' onClick={() => deleteFiles()}>
            Удалить{selectedFiles?.length ? ` (${selectedFiles?.length})` : ''}
          </MDBBtn>
          <MDBBtn className='margin-button-files-panel' onClick={() => refresh()}>Обновить</MDBBtn>
          <MDBBtn className='margin-button-files-panel' onClick={() => setIsOpenCreateFolderDialog(true)}>Создать папку</MDBBtn>
          <MDBBtn className='margin-button-files-panel' onClick={() => uploadFile()}>Загрузить файл</MDBBtn>
          <input hidden type="file" multiple ref={uploadRef} onChange={uploadFiles} />
          <FilesUploadButton style={{ marginLeft: '8px' }} />
        </div>    
        <FoldersBreadcrumbsControl
          bucketTree={bucketTree}
          selectedFolder={selectedFolder}
          selectedFileName={selectedSingleFile ? getFileNameByPrefix(selectedSingleFile.fullName) : ''}
          onFolderClick={handleFolderClick}
        />
        <BucketObjectsControl
          bucketName={bucketId}
          singleSelectedFile={selectedSingleFile ? selectedSingleFile.fullName : ''}
          onFileSelectionChanged={handleFileSelectionChanged}
          folder={selectedFolder ? selectedFolder : bucketTree}
          onFolderClick={handleFolderClick}
          onSelectSingleFile={handleSingleFileClick}
        />
      </div>
      <SelectedFilePanel></SelectedFilePanel>
    </div>
    <CreateFolderDialog isOpen={isOpenCreateFolderDialog} parent={getParentFolder()} onClose={handleCloseCreateFolderDialog}></CreateFolderDialog>
  </>;
};
