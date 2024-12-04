import { FC, useEffect, useState } from 'react';
import { MDBCheckbox, MDBIcon } from 'mdb-react-ui-kit';
import { BucketTreeFile, BucketTreeFolder } from '../../models/bucketTree.model';
import FileListItem from './FileListItem/FileListItem';
import './BucketObjectsControl.scss';
import { getDateDisplayFormat, getFileSizeDisplayFormat } from '../../helper/ui.helper';

export interface IFileStateData {
  file: BucketTreeFile;
  value: boolean;
}
export interface IBucketObjectsControlProps {
  bucketName: string;
  folder: BucketTreeFolder | null;
  onFolderClick(folder: BucketTreeFolder): void;
  onFileSelectionChanged(data: IFileStateData[]): void;
  onSelectSingleFile(fileFullName: string): void;
  singleSelectedFile: string;
}

export const BucketObjectsControl: FC<IBucketObjectsControlProps> = ({  
  folder,
  onFolderClick,
  onFileSelectionChanged,
  onSelectSingleFile,
  singleSelectedFile
}) => {
  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
  }

  const createFolderControl = (item: BucketTreeFolder) => {
    return <div onClick={() => folderClick(item)} className='folder-item-root'>
      <div style={{ opacity: '0.1' }}><MDBCheckbox /></div>
      <MDBIcon className='explore-list-icon' icon='folder' />
      {item.name}
    </div>
  }

  const handleFileClick = async (file: BucketTreeFile) => {    
    onSelectSingleFile(`${folder?.prefix ?? ''}${file.name}`);
  }

  const handleFileSelectionChanged = (data: IFileStateData[]) => {
    onFileSelectionChanged(data);
  }

  const createFileControl = (file: BucketTreeFile, isChecked: boolean | undefined = undefined) => {
    const isSingleSelectedFile = singleSelectedFile === file.prefix;
    return (
      <FileListItem 
        className={`explore-item ${isSingleSelectedFile ? 'explore-item-selected' : ''}`}
        file={file}
        onClick={() => handleFileClick(file)}
        selectionChanged={(value: boolean) => handleFileSelectionChanged([{ file, value }])}
        isSelected={isChecked}
      />
     )
  }

  const folders = folder?.folders ?? [];
  const files = folder?.files ?? [];

  const [allSelected, setAllSelected] = useState<boolean>(false);
  const handleSelectionAll = () => {    
    const value = !allSelected;    
    handleFileSelectionChanged(files.map(t => {
      return { file: t, value }
    }));
    setAllSelected(value);
  }

  useEffect(() => {

  }, [allSelected]);

  useEffect(() => {
    setAllSelected(false);
  }, [folder]);  

  return <div style={{ padding: '4px', margin: '4px', border: '1px solid #ccc' }}>
    <div style={{ margin: '4px', paddingBottom: '4px', fontWeight: 'bold', display: 'flex', flexDirection: 'row', borderBottom: '1px solid #ccc' }}>
      <div><MDBCheckbox checked={allSelected} onChange={handleSelectionAll} /></div>
      <div style={{ marginLeft: '1rem', flex: 1 }}>Название</div>
      <div style={{ width: '150px' }}>Изменен</div>
      <div style={{ width: '150px' }}>Размер файла</div>
    </div>
    <div style={{ margin: '4px', fontWeight: 'bold' }}>          
      {folders.map((t, i) => {
        return (
          <div key={t.prefix + i}>{createFolderControl(t)}</div>          
        )
      })}
      {files.map((t, i) => {
        return (
          <div style={{ display: 'flex', flexDirection: 'row' }} key={t.prefix + i}>
            <div key={t.etag + t.name} style={{ flex: 1, marginRight: '1rem' }}>{createFileControl(t, allSelected)}</div>            
            <div style={{ width: '150px' }}>{getDateDisplayFormat(t.lastModifiedDateTime)}</div>
            <div style={{ width: '150px' }}>{getFileSizeDisplayFormat(t.size)}</div>
          </div>
        )
      })}
    </div>
  </div>
};

export default BucketObjectsControl; 