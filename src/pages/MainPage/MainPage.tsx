import { FC } from 'react';
import { BucketExplorer } from '../../modules/storage/components/BucketExplorer/BucketExplorer';

export interface IMainPageProps {}

export const MainPage: FC<IMainPageProps> = () => {
  return <>
    <div>
      Это главная старница
    </div>
    <BucketExplorer />
  </>;
};
