import { FC } from 'react';
import { MDBCheckbox, MDBIcon } from 'mdb-react-ui-kit';
import { BucketTreeFile, BucketTreeFolder } from '../../models/bucketTree.model';
import FileListItem from './FileListItem/FileListItem';
import './BucketObjectsControl.scss';

export interface IBucketObjectsControlProps {
  folder: BucketTreeFolder | null;
  onFolderClick(folder: BucketTreeFolder): void;
  onFileSelectionChanged(file: BucketTreeFile): void;
}

export const BucketObjectsControl: FC<IBucketObjectsControlProps> = ({folder, onFolderClick, onFileSelectionChanged}) => {  

  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
  }

  const createFolderControl = (item: BucketTreeFolder) => {
    return <div onClick={() => folderClick(item)} className='folder-item-root'>
      <div style={{opacity: '0.1'}}><MDBCheckbox /></div>
      <MDBIcon className='explore-list-icon' icon='folder' />
      {item.name}
    </div>
  }

  const createFileControl = (file: BucketTreeFile) => {
    return (
      <FileListItem 
        className='explore-item'
        file={file}
        onClick={() => alert(file.name)}
        selectionChanged={() => onFileSelectionChanged(file)}
      />
     )
  }

  const folders = folder?.folders ?? [];
  const files = folder?.files ?? [];

  return <div style={{padding: '4px', margin: '4px', border: '1px solid #ccc'}}>
    <div style={{margin: '4px', fontWeight: 'bold'}}>          
      {folders.map((t, i) => {
        return (
          <div key={t.prefix + i}>{createFolderControl(t)}</div>          
        )
      })}
      {files.map((t) => {
        return (
          <div key={t.etag}>{createFileControl(t)}</div>
        )
      })}
    </div>
  </div>
};

export default BucketObjectsControl; 