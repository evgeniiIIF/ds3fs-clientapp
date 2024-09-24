import { FC } from 'react';
import './FilesUploaderPanel.scss';

export interface IFilesUploaderPanelProps {  
  uploads: string[];
}

const FilesUploaderPanel: FC<IFilesUploaderPanelProps> = ({uploads}) => {
  return (
    <div className='uploader-panel-container'>
      Есть загрузки: {uploads.length}
      {uploads.map((t, i) => {
        return (
          <div key={i} style={{borderTop: '1px solid #CCC', margin: '8px 0'}}>{t}</div>
        )}
      )}      
    </div>
)};

export default FilesUploaderPanel; 