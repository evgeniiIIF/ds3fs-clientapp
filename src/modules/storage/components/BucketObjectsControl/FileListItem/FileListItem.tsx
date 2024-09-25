import { FC } from 'react';
import { MDBIcon } from 'mdb-react-ui-kit';
import { BucketTreeFile } from '../../../models/bucketTree.model';
import './FileListItem.css';

export interface IFileListItemProps {
  className: string;
  file: BucketTreeFile;
  onClick(folder: BucketTreeFile): void;
}

export const FileListItem: FC<IFileListItemProps> = ({file, onClick, className}) => {
  return (<div onClick={() => onClick(file)} className={className}>
    <MDBIcon className='icon-explore-list' icon='file' />
    {file.name}
  </div>)
};

export default FileListItem; 