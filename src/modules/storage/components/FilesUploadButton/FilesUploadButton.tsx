import { FC, useEffect, useState } from 'react';
import { MDBIcon, MDBSpinner } from 'mdb-react-ui-kit';
import { useObservable } from '../../../../share/hooks/observable.hook';
import { uploadFileService } from '../../services/uploadFile.service';
import { UploadFile, UploadFileState } from '../../models/uploadFile';
import './FilesUploadButton.css';

export interface IFilesUploadButtonProps {
  style: React.CSSProperties | undefined;
}

interface UploadStates {
  hasActive: boolean;
  hasErrors: boolean;
}

export const FilesUploadButton: FC<IFilesUploadButtonProps> = ({ style }) => {    
  const uploads = useObservable<UploadFile[]>(uploadFileService.uploads);  
  const [uploadStates, setUploadStates] = useState<UploadStates>({ hasActive: false, hasErrors: false });
  
  useEffect(() => {
    setUploadStates({
      hasActive: uploads.some(t => t.state === UploadFileState.Progress),
      hasErrors: uploads.some(t => t.state === UploadFileState.Error)
    });    
  }, [uploads]);  
    
  const showUploadingPanel = useObservable<boolean>(uploadFileService.showUploadingPanel);
  const handleClick = () => {
    uploadFileService.setUploadingPanelState(!showUploadingPanel);
  }

  return (
    <div className="upload-button-root" style={style} onClick={() => handleClick()}>
      <MDBIcon icon="upload"></MDBIcon>
      <div className="upload-button-state">
        {uploadStates.hasActive && !uploadStates.hasErrors && <MDBSpinner grow color='success' size='sm' />}
        {uploadStates.hasErrors && <MDBSpinner grow color='danger' size='sm' />}
        {!uploadStates.hasErrors && !uploadStates.hasActive && <div className='no-active'></div>}
      </div>
    </div>
  );
};
