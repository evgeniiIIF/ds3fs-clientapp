import { FC, useEffect, useState } from 'react';
import { BucketTree, BucketTreeFolder, findParentFolder } from '../../models/bucketTree.model';
import './FoldersBreadcrumbsControl.scss';
import { MDBIcon } from 'mdb-react-ui-kit';

export interface IFoldersBreadcrumbsControlProps {
  bucketTree: BucketTree;
  selectedFolder: BucketTreeFolder | null;
  onFolderClick(folder: BucketTreeFolder | null): void;  
}

const FoldersBreadcrumbsControl: FC<IFoldersBreadcrumbsControlProps> = ({bucketTree, selectedFolder, onFolderClick}) => {

  const [folders, setFolders] = useState<BucketTreeFolder[]>([]);
  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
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
    <MDBIcon onClick={() => onFolderClick(null)} icon='home' className='breadcrumb-folders-home'></MDBIcon>
    {folders.map((t, i) => {
      return (<div key={i} style={{display: 'flex', flexDirection: 'row'}}>
        <div className='breadcrumb-folders-separator'>/</div>
        <div className='breadcrumb-folders-item' onClick={() => folderClick(t)}>{t.name}</div>
      </div>)
      })
    }
  </div>
};

export default FoldersBreadcrumbsControl; 