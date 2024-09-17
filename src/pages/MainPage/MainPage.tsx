import { FC, useState, useEffect } from 'react';
import mc from '../../share/mc';
import BucketsNavigationControl from '../../modules/storage/components/BucketsNavigationControl/BucketsNavigationControl';
// import { BucketExplorer } from '../../modules/storage/components/BucketExplorer/BucketExplorer';

export interface IMainPageProps {}

export const MainPage: FC<IMainPageProps> = () => {
  const [buckets, setBuckets] = useState<string[]>([]);
  const [objects, setObjects] = useState<string[]>([]);

  const loadBucket = async (name: string) => {
    await listObjectsOfBucket(name);    
  }  

  const listObjectsOfBucket = async (name: string = "") => {
    try {
      const bucket = !!name ? name : buckets[0];
      const objectsStream = mc.extensions.listObjectsV2WithMetadata(bucket, '', true, '');
      
      setObjects(() => {
        return [];
      });

      objectsStream.on('data', async (chunk: any) => {
        const {name: objectName} = chunk
        // const presignedUrl = await mc.presignedGetObject(bucket, objectName, 24 * 60 * 60)
        setObjects((prev: any) => {
          return [...prev, objectName]
        })
      });
      objectsStream.on('error', (err: any) => {
        console.log("::Chunk Error::", err)
      });
      objectsStream.on('end', () => {
        console.log("::Chunk End::")
      });
    } catch (err) {
      console.log("Error in list objects", err)
    }
  };

  const getBuckets = async () => {
    const res: any[] = await mc.listBuckets();
    console.log(res);
    setBuckets(res.map(t => t.name));    
  };

  useEffect(() => {
    getBuckets();
  }, []);  
  
  return <>
    <div>
      Это главная старница
    </div>
    Бакеты:
    {buckets.map((t, i) => {
      return (
        <div key={i} style={{fontWeight: 'bold', fontSize: '20px', cursor: 'pointer'}} onClick={() => loadBucket(t)}>{t}</div>
      )
    })}
    <div>---------</div>
    Файлы:
    {objects.map((t, i) => {
      return (
        <div key={i} style={{fontWeight: 'bold', fontSize: '20px'}}>{t}</div>
      )
    })}
    <div>
      <hr></hr>
      <div>Навигация по бакетам (переход на страницу с конкретным бакетом по идентификатору):</div>
      <BucketsNavigationControl buckets={buckets}></BucketsNavigationControl>
    </div>
    {/* {(buckets && buckets.length > 0) && <div><button onClick={() => loadFirstBucket()}>Загрузить</button></div>} */}
    {/* <BucketExplorer /> */}
  </>;
};
