import { FC } from 'react';
import { BucketObjects } from '../../modules/storage/components/BucketObjects/BucketObjects';

export interface IBucketFilesPageProps {}

export const BucketFilesPage: FC<IBucketFilesPageProps> = () => {  
   
  return <>
    <BucketObjects></BucketObjects>
  </>;
};
