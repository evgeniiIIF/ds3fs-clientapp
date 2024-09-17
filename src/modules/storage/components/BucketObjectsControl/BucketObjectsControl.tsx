import { FC } from 'react';
import { BucketFileModel, BucketFolderModel, BucketObjectModel, BucketObjectType } from '../../models/bucketObject.model';
import { MDBIcon } from 'mdb-react-ui-kit';
import './BucketObjectsControl.scss';

export interface IBucketObjectsControlProps {
  objects: BucketObjectModel[];
  onFolderClick(folderPrefix: string): void;
}

export const BucketObjectsControl: FC<IBucketObjectsControlProps> = ({objects, onFolderClick}) => {

  const folderClick = (prefix: string) => {
    onFolderClick(prefix);
  }

  const createObjectControl = (model: BucketObjectModel) => {
    if (model.type === BucketObjectType.File) {
      const fileObject = model as BucketFileModel;
      return <div>
        <MDBIcon className='icon-explore-list' icon='file' />
        {fileObject.name}
      </div>
    } else {
      const fileObject = model as BucketFolderModel;
      return <div onClick={() => folderClick(fileObject.prefix)} className='explore-item'>
        <MDBIcon className='icon-explore-list' icon='folder' />        
        {fileObject.name}
      </div>
    }
  }

  return <>
    <div>Содержимое бакета:</div>
    <div style={{margin: '4px', fontWeight: 'bold'}}>          
    {objects.map((t, i) => {
      return (
        <div key={i}>{createObjectControl(t)}</div>
      )
    })}
    </div>
  </>
};

export default BucketObjectsControl; 