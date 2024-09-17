import { FC } from 'react';

export interface IBucketObjectsControlProps {
  objects: string[];
}

export const BucketObjectsControl: FC<IBucketObjectsControlProps> = ({objects}) => {

  return <>
    <div>Содержимое бакета:</div>
    <div style={{margin: '4px', fontWeight: 'bold'}}>          
    {objects.map((t, i) => {
      return (
        <div key={i}>{t}</div>
      )
    })}
    </div>
  </>
};

export default BucketObjectsControl; 