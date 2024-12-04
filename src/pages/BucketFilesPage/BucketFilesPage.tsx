import { FC } from 'react';
import { BucketObjects } from '../../modules/storage/components/BucketObjects/BucketObjects';

export type IBucketFilesPageProps = object

export const BucketFilesPage: FC<IBucketFilesPageProps> = () => {  
   
  return <>
    <BucketObjects></BucketObjects>
  </>;
};
