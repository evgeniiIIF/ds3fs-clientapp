import { FC, useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router';
import BucketObjectsControl from '../BucketObjectsControl/BucketObjectsControl';
import { bucketObjectsLoaderService } from '../../services/bucketObjectsLoader.service';
import { MDBBtn } from 'mdb-react-ui-kit';
import './BucketObjects.scss';

export interface IBucketObjectsProps {}

export const BucketObjects: FC<IBucketObjectsProps> = () => {  
  const { bucketId } = useParams();
  
  const [objects, setObjects] = useState<string[]>([]);
  const loading = useRef<boolean>(false);

  const loadBucketObjects = async (bucketId: string) => {
    try {
      bucketObjectsLoaderService.listObjects(bucketId, '', true, '', setObjects, loading);
    } catch (err) {
      console.log("Error in list objects", err)
    }
  };

  useEffect(() => {
    if (bucketId) {
      loadBucketObjects(bucketId);
    }
  }, [bucketId]);

  const refresh = () => {
    if (bucketId) {
      loadBucketObjects(bucketId);
    }
  }
  
  return <>
    <div>
      <MDBBtn className='margin-button-files-panel' onClick={() => refresh()}>Обновить</MDBBtn>
      <MDBBtn className='margin-button-files-panel'>Создать папку</MDBBtn>
      <MDBBtn className='margin-button-files-panel'>Загрузить файл</MDBBtn>
    </div>
    <BucketObjectsControl objects={objects}></BucketObjectsControl>
  </>;
};
