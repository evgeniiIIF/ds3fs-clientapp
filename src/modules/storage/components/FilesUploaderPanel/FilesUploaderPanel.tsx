import { FC } from 'react';
import { UploadFile, storageService } from '../../services/storage.service';
import { MDBIcon } from 'mdb-react-ui-kit';
import './FilesUploaderPanel.css';
import UploadFileInfo from './UploadFileInfo/UploadFileInfo';

export interface IFilesUploaderPanelProps {  
  uploads: UploadFile[];
}

const FilesUploaderPanel: FC<IFilesUploaderPanelProps> = ({uploads}) => {
  const handleCloseClick = () => {
    storageService.setUploadingPanelState(false);
  }

  const handleClean = (uploadFile: UploadFile | null = null) => {
    if (uploadFile) {
      storageService.removeUpload(uploadFile);
    } else {
      storageService.removeFinished();
    }
  }

  return (
    <div className='uploader-panel-container'>
      <div className='uploader-panel-header'>        
        <div>Загрузка файлов</div>
        <div>
          <MDBIcon className='upload-panel-clean' icon='trash' onClick={() => handleClean()} style={{marginRight: '16px'}} />
          <MDBIcon icon="close" onClick={() => handleCloseClick()}></MDBIcon>
        </div>
      </div>
      {uploads.map((t) => {
        return (
          <div key={t.id} style={{borderTop: '1px solid #CCC', margin: '8px 0'}}>
            <UploadFileInfo uploadFile={t} onClean={() => handleClean(t)} />
          </div>
        )}
      )}
      {uploads.length === 0 && <div>
        Нет информации о загрузках
      </div>}
    </div>
)};

export default FilesUploaderPanel; 