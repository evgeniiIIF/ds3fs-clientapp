import { FC, useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useParams } from 'react-router';
import BucketObjectsControl from '../BucketObjectsControl/BucketObjectsControl';
import { bucketObjectsLoaderService } from '../../services/bucketObjectsLoader.service';
import { MDBBtn } from 'mdb-react-ui-kit';
import './BucketObjects.scss';
import { BucketObjectModel } from '../../models/bucketObject.model';

export interface IBucketObjectsProps {}

export const BucketObjects: FC<IBucketObjectsProps> = () => {  
  const { bucketId } = useParams();
  const location = useLocation();
  
  const [objects, setObjects] = useState<BucketObjectModel[]>([]);
  const [prefix, setPrefix] = useState<string>("");
  const loading = useRef<boolean>(false);

  const loadBucketObjects = async (bucketId: string, prefix: string) => {
    try {
      bucketObjectsLoaderService.listObjects(bucketId, prefix, false, '', setObjects, loading);
    } catch (err) {
      console.log("Error in list objects", err)
    }
  };

  const getBucketInnerPath = useCallback((bucketId: string): string[] => {
    const pathname = location.pathname;
    const searchBucketString = `/${bucketId}/`;
    const index = pathname.indexOf(`${searchBucketString}`);
    const path = index > -1 ? pathname.substring(index + searchBucketString.length, pathname.length) : '';
    return path ? path.split('/') : [];
  }, [location]);

  useEffect(() => {
    if (bucketId) {      
      const innerPath = getBucketInnerPath(bucketId);
      console.log(innerPath);
      loadBucketObjects(bucketId, prefix);
    }
  }, [bucketId, prefix, getBucketInnerPath]);

  const refresh = () => {
    if (bucketId) {
      loadBucketObjects(bucketId, prefix);
    }
  }

  const folderClickHandle = (prefix: string) => {
    alert(prefix);
    setPrefix(prefix);
    if (bucketId) {
      loadBucketObjects(bucketId, prefix);
    }
  }
  
  return <>
    <div>
      <MDBBtn className='margin-button-files-panel' onClick={() => refresh()}>Обновить</MDBBtn>
      <MDBBtn className='margin-button-files-panel'>Создать папку</MDBBtn>
      <MDBBtn className='margin-button-files-panel'>Загрузить файл</MDBBtn>
    </div>
    <BucketObjectsControl objects={objects} onFolderClick={folderClickHandle}></BucketObjectsControl>
  </>;
};
