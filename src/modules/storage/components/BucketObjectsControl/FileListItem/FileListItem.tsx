import { FC, useState } from 'react';
import { MDBCheckbox, MDBIcon } from 'mdb-react-ui-kit';
import { BucketTreeFile } from '../../../models/bucketTree.model';
import './FileListItem.css';

export interface IFileListItemProps {
  className: string;
  file: BucketTreeFile;
  onClick(): void;
  selectionChanged(): void;
}

export const FileListItem: FC<IFileListItemProps> = ({file, onClick, selectionChanged, className}) => {
  const [isChecked, setIsChecked] = useState<boolean>(false);

  const handleSelectionClick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsChecked(!isChecked);
    selectionChanged();
  }

  const preventClick = (e: React.MouseEvent<HTMLInputElement>) => {
    e.stopPropagation();    
  }
  
  return (<div onClick={() => onClick()} className={`file-item-root ${className}`}>
    <MDBCheckbox checked={isChecked} onChange={handleSelectionClick} onClick={(e) => preventClick(e)} />
    <MDBIcon className='explore-list-icon' icon='file' />
    {file.name}
  </div>)
};

export default FileListItem; 