import { FC } from 'react';
import './PageLoader.scss';
import { MDBSpinner } from 'mdb-react-ui-kit';
import { settingsService } from '../../../share/services/settings.service';

export const PageLoader: FC = () => {
  return (
    <div className='spinner-container'>     
      <MDBSpinner className='ms-2' color={settingsService.isLight ? 'dark' : 'light'}></MDBSpinner>
      <span className='spinner-loading-info'>Инициализация приложения...</span>
      <span className='spinner-loading-error'></span>
    </div>
  )
};

export default PageLoader; 