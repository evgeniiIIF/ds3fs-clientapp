import { FC, useEffect, useState } from 'react';
import { BucketTree, BucketTreeFolder, findParentFolder } from '../../models/bucketTree.model';
import './FoldersBreadcrumbsControl.scss';
import { MDBIcon } from 'mdb-react-ui-kit';

export interface IFoldersBreadcrumbsControlProps {
  bucketTree: BucketTree;
  selectedFolder: BucketTreeFolder | null;
  selectedFileName: string;
  onFolderClick(folder: BucketTreeFolder | null): void;  
}

const FoldersBreadcrumbsControl: FC<IFoldersBreadcrumbsControlProps> = ({ bucketTree, selectedFolder, onFolderClick, selectedFileName }) => {

  const [folders, setFolders] = useState<BucketTreeFolder[]>([]);
  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
  }

  const handleBackClick = () => {
    if (folders.length > 0) {
      onFolderClick(folders.length > 1 ? folders[folders.length - 2] : null);
    }
  }

  useEffect(() => {
    const result: BucketTreeFolder[] = [];
    let currFolder = selectedFolder;
    if (currFolder) {
      result.push(currFolder);
      while (currFolder) {
        currFolder = findParentFolder(bucketTree, currFolder.prefix);
        if (currFolder && currFolder.prefix) {
          result.unshift(currFolder)
        }
      }
    }
    setFolders(result);
  }, [selectedFolder, bucketTree]);

  return <div className='breadcrumb-folders-root'>
    <MDBIcon onClick={() => handleBackClick()} icon='arrow-left' style={{ opacity: folders.length === 0 ? '0.3' : '1' }}></MDBIcon>
    <MDBIcon onClick={() => onFolderClick(null)} icon='home' className='breadcrumb-folders-home'></MDBIcon>
    {folders.map((t, i) => {
      return (<div key={i} style={{ display: 'flex', flexDirection: 'row' }}>
        <div className='breadcrumb-folders-separator'>/</div>
        <div className='breadcrumb-folders-item' onClick={() => folderClick(t)}>{t.name}</div>
      </div>)
      })
    }
    {selectedFileName && <>
      <div className='breadcrumb-folders-separator'>/</div>
      <div className='breadcrumb-folders-file-item' style={{ color: '#CCC' }}>{selectedFileName}</div>
    </>}
  </div>
};

export default FoldersBreadcrumbsControl; 