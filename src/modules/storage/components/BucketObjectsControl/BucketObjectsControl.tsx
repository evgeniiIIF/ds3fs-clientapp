import { FC, useEffect, useState } from 'react';
import { MDBCheckbox, MDBIcon } from 'mdb-react-ui-kit';
import { BucketTreeFile, BucketTreeFolder } from '../../models/bucketTree.model';
import FileListItem from './FileListItem/FileListItem';
import { storageService } from '../../services/storage.service';
import './BucketObjectsControl.scss';
import { objectsExplorerService } from '../../services/objectsExplorer.service';

export interface IFileStateData {
  file: BucketTreeFile;
  value: boolean;
}
export interface IBucketObjectsControlProps {
  bucketName: string;
  folder: BucketTreeFolder | null;
  onFolderClick(folder: BucketTreeFolder): void;
  onFileSelectionChanged(data: IFileStateData[]): void;
}

export const BucketObjectsControl: FC<IBucketObjectsControlProps> = ({bucketName, folder, onFolderClick, onFileSelectionChanged}) => {  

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

  const handleFileClick = async (file: BucketTreeFile) => {    
    objectsExplorerService.selectFile(bucketName, `${folder?.prefix ?? ''}${file.name}`);
  }

  const handleFileSelectionChanged = (data: IFileStateData[]) => {
    onFileSelectionChanged(data);
  }

  const createFileControl = (file: BucketTreeFile, isSelected: boolean | undefined = undefined) => {
    return (
      <FileListItem 
        className='explore-item'
        file={file}
        onClick={() => handleFileClick(file)}
        selectionChanged={(value: boolean) => handleFileSelectionChanged([{file, value}])}
        isSelected={isSelected}
      />
     )
  }

  const folders = folder?.folders ?? [];
  const files = folder?.files ?? [];

  const [allSelected, setAllSelected] = useState<boolean>(false);
  const handleSelectionAll = () => {    
    const value = !allSelected;    
    handleFileSelectionChanged(files.map(t => {
      return {file: t, value}
    }));
    setAllSelected(value);
  }

  useEffect(() => {

  }, [allSelected]);

  useEffect(() => {
    setAllSelected(false);
  }, [folder]);  

  return <div style={{padding: '4px', margin: '4px', border: '1px solid #ccc'}}>
    <div style={{margin: '4px', paddingBottom: '4px', fontWeight: 'bold', display: 'flex', flexDirection: 'row', borderBottom: '1px solid #ccc'}}>
      <div><MDBCheckbox checked={allSelected} onChange={handleSelectionAll} /></div>
      <div style={{marginLeft: '1rem'}}>Название</div>
    </div>
    <div style={{margin: '4px', fontWeight: 'bold'}}>          
      {folders.map((t, i) => {
        return (
          <div key={t.prefix + i}>{createFolderControl(t)}</div>          
        )
      })}
      {files.map((t) => {
        return (
          <div key={t.etag + t.name}>{createFileControl(t, allSelected)}</div>
        )
      })}
    </div>
  </div>
};

export default BucketObjectsControl; 