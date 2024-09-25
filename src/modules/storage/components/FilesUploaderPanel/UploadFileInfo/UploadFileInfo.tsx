import { FC, useEffect, useState } from 'react';
import { UploadFile, UploadFileState } from '../../../services/storage.service';
import { MDBIcon, MDBProgress, MDBProgressBar } from 'mdb-react-ui-kit';
import './UploadFileInfo.css';

export interface IUploadFileInfoProps {  
  uploadFile: UploadFile;
  onClean(): void;
}

type colorTypes = 'light' | 'danger' | 'success' | 'primary';

const UploadFileInfo: FC<IUploadFileInfoProps> = ({uploadFile, onClean}) => {
  const [color, setColor] = useState<colorTypes>('light');
  const [progress, setProgress] = useState<number>(0);

  const cleanClickHandler = () => {
    onClean();
  }

  useEffect(() => {
    let value: colorTypes = 'light';
    switch(uploadFile.state) {
      case UploadFileState.Error:
        value = 'danger'
        break;
      case UploadFileState.Success:
        value = 'success'
        break;
      case UploadFileState.Progress:
        value = 'primary'
        break;        
      default:
        value = 'light';
    }
    setColor(value);
  }, [uploadFile]);

  useEffect(() => {
    let value: number = 0;
    switch(uploadFile.state) {
      case UploadFileState.Error:
      case UploadFileState.Success:
      case UploadFileState.Cancel:
        value = 100
        break;
      case UploadFileState.Progress:
        value = 30
        break;        
      default:
        value = 0;
    }
    setProgress(value);
  }, [uploadFile]);  

  const state = uploadFile.state;
  const showCleanButton = state === UploadFileState.Success || state === UploadFileState.Error;
  
  return (
    <>
      <div className='upload-panel-header'>
        <div className='upload-panel-caption'>{uploadFile.name}</div>
        {showCleanButton && <MDBIcon className='upload-panel-clean' icon='trash' onClick={() => cleanClickHandler()} />}
      </div>
      <div>
        <div>Статус: {uploadFile.state}</div>
        <MDBProgress>
          <MDBProgressBar bgColor={color} width={progress} />
        </MDBProgress>
      </div>
    </>
  )
}

export default UploadFileInfo; 