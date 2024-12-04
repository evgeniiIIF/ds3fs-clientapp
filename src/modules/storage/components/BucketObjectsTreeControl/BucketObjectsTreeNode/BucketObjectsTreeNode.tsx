import { FC, useState } from 'react';
import './BucketObjectsTreeNode.scss';
import { BucketTreeFolder } from '../../../models/bucketTree.model';
import { MDBIcon } from 'mdb-react-ui-kit';

export interface IBucketObjectsTreeNodeProps {
  folder: BucketTreeFolder;
  selectedFolder: BucketTreeFolder | null;
  onFolderClick(folder: BucketTreeFolder): void;
}

const BucketObjectsTreeNode: FC<IBucketObjectsTreeNodeProps> = ({ folder, selectedFolder, onFolderClick }) => {

  const [isExpand, setExpand] = useState<boolean>(false);

  const folderClick = (folder: BucketTreeFolder) => {
    setExpand(true);
    onFolderClick(folder);
  }

  const handleExpandClick = () => {
    if (!isExpand) {
      folderClick(folder);
    } else {
      setExpand(!isExpand);
    }
  }

  const folders = (folder.folders ?? []);

  const isSelected = selectedFolder?.prefix === folder.prefix;

  return <>
    <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
      <MDBIcon className='tree-expand-icon' fas icon={isExpand ? `angle-down` : `angle-right`} onClick={() => handleExpandClick()} />
      <div onClick={() => folderClick(folder)} className={`tree-item ${isSelected ? 'tree-item-selected' : ''}`}>
        <MDBIcon icon='folder' className='tree-icon' />
        {folder.name}
      </div>
    </div>
    <div style={{ display: isExpand ? 'inherit' : 'none' }}>
      {folders.map((t, i) => {
        return (<div key={i} style={{ marginLeft: '25px' }}>
          <BucketObjectsTreeNode selectedFolder={selectedFolder} onFolderClick={folderClick} folder={t}></BucketObjectsTreeNode>
        </div>)
      })}
    </div>
  </>
};

export default BucketObjectsTreeNode;