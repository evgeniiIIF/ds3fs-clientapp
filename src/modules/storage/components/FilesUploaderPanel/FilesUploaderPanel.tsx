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
          <div key={i}>{t}</div>
        )}
      )}      
    </div>
)};

export default FilesUploaderPanel; 