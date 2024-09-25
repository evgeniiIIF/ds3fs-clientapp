import { FC } from 'react';
import { MDBIcon } from 'mdb-react-ui-kit';
import './BucketObjectsControl.scss';
import { BucketTreeFile, BucketTreeFolder } from '../../models/bucketTree.model';
import FileListItem from './FileListItem/FileListItem';

export interface IBucketObjectsControlProps {
  folder: BucketTreeFolder | null;
  onFolderClick(folder: BucketTreeFolder): void;
}

export const BucketObjectsControl: FC<IBucketObjectsControlProps> = ({folder, onFolderClick}) => {

  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
  }

  const createFolderControl = (item: BucketTreeFolder) => {
    return <div onClick={() => folderClick(item)} className='explore-item'>
      <MDBIcon className='icon-explore-list' icon='folder' />
      {item.name}
    </div>
  }

  const createFileControl = (item: BucketTreeFile) => {
    return (
      <FileListItem className='explore-item' file={item} onClick={(file: BucketTreeFile) => alert(file.name)} />
     )
  }

  const folders = folder?.folders ?? [];
  const files = folder?.files ?? [];

  return <div style={{padding: '4px', margin: '4px', border: '1px solid #ccc'}}>
    <div style={{margin: '4px', fontWeight: 'bold'}}>          
      {folders.map((t, i) => {
        return (
          <div key={i}>{createFolderControl(t)}</div>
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