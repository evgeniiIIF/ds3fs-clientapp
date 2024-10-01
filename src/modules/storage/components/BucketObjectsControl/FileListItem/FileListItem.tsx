import { FC, useEffect, useState } from 'react';
import { MDBCheckbox, MDBIcon } from 'mdb-react-ui-kit';
import { BucketTreeFile } from '../../../models/bucketTree.model';
import './FileListItem.css';

export interface IFileListItemProps {
  isSelected: boolean | undefined,
  className: string;
  file: BucketTreeFile;
  onClick(): void;
  selectionChanged(value: boolean): void;
}

export const FileListItem: FC<IFileListItemProps> = ({file, onClick, selectionChanged, isSelected, className}) => {
  const [isChecked, setIsChecked] = useState<boolean>(false);

  const handleSelectionClick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsChecked(!isChecked);
    selectionChanged(!isChecked);
  }
  const getFileIcon = (format: string) => {
    format = format ?? '';
    let formatTemplate = format;
    if (format.indexOf('image/') === 0) {
      formatTemplate = 'image/*'
    };
    switch(formatTemplate) {
      case 'audio/mpeg':
        return 'music'
      case 'image/*':
        return 'image';
      case 'application/pdf':
        return 'file-pdf'
      default:
        return 'file';
    }
  }

  const preventClick = (e: React.MouseEvent<HTMLInputElement>) => {
    e.stopPropagation();
  }

  useEffect(() => {
    if (isSelected !== true && isSelected !== false) {
      return;
    }

    setIsChecked(isSelected);
  }, [isSelected]);
  
  return (<div onClick={() => onClick()} className={`file-item-root ${className}`}>
    <MDBCheckbox checked={isChecked} onChange={handleSelectionClick} onClick={(e) => preventClick(e)} />
    <MDBIcon className='explore-list-icon' icon={getFileIcon(file.format)} />
    {file.name}
  </div>)
};

export default FileListItem; 