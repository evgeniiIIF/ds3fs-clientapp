import { FC } from 'react';
import { BucketTree, BucketTreeFolder } from '../../models/bucketTree.model';
import BucketObjectsTreeNode from './BucketObjectsTreeNode/BucketObjectsTreeNode';
import { MDBIcon } from 'mdb-react-ui-kit';
import './BucketObjectsTreeControl.scss';

export interface IBucketObjectsTreeControlProps {
  treeCaption: string;
  bucketTree: BucketTree;
  selectedFolder: BucketTreeFolder | null;
  onFolderClick(folder: BucketTreeFolder | null): void;
}

const BucketObjectsTreeControl: FC<IBucketObjectsTreeControlProps> = ({ treeCaption, bucketTree, selectedFolder, onFolderClick }) => {

  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
  }

  const folders = (bucketTree.folders ?? []);

  return <div style={{ padding: '4px', margin: '4px', border: '1px solid #ccc' }}>
    <div style={{ borderBottom: '1px solid #ccc', backgroundColor: 'ghostwhite' }} onClick={() => onFolderClick(null)}>
      <MDBIcon icon='home' className='tree-icon' />
      {treeCaption}
    </div>
    {folders.map((t, i) => {
      return (<div key={i}>
        <BucketObjectsTreeNode selectedFolder={selectedFolder} onFolderClick={folderClick} folder={t}></BucketObjectsTreeNode>
      </div>)
      }
    )}
    {folders.length === 0 ? 'Папок нет' : null}
  </div>
};

export default BucketObjectsTreeControl; 