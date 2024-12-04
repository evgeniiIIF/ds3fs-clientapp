import { FC, useState } from "react";
import { BucketFileInfo } from "../../../models/bucketObject.model";
import FileActionsControl from "../FileActionsPanel/FileActionsControl";
import { storageService } from "../../../services/storage.service";
import { getDateDisplayFormat, getFileSizeDisplayFormat } from "../../../helper/ui.helper";

export interface IFileInfoControlProps {
  fileInfo: BucketFileInfo;
  onClose(): void;
}

const FileInfoControl: FC<IFileInfoControlProps> = ({ fileInfo, onClose }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const hanldeClose = () => {
    onClose();      
  }

  const contentType = fileInfo.metadata["Content-Type"];
  const tags = fileInfo.tags;
  const tagsKeys = Object.keys(tags);

  const handlePreviewClick = async () => {    
    const response = await storageService.downloadFile(fileInfo.bucket, fileInfo.fullName);
    const blob = await response.blob();
    if (!blob) return;

    const url = URL.createObjectURL(blob);
    setPreviewUrl(url)
  }

  return (
    <>
      <h3>{fileInfo.name}</h3>
      <button onClick={hanldeClose} className="mi-side-bar__clear-btn">X</button>

      <FileActionsControl fileInfo={fileInfo}></FileActionsControl>

      <div className="mi-side-bar__group">
        <h4>Данные о файле</h4>
        <div className="mi-side-bar__group__row">
          <span className="mi-side-bar__group__row__name">Название</span>
          <span className="mi-side-bar__group__row__value">{fileInfo.name}</span>
        </div>            
        <div className="mi-side-bar__group__row">
          <span className="mi-side-bar__group__row__name">Дата изменения</span>
          <span className="mi-side-bar__group__row__value">{getDateDisplayFormat(fileInfo.lastModified)}</span>
        </div>
        <div className="mi-side-bar__group__row">
          <span className="mi-side-bar__group__row__name">Формат</span>
          <span className="mi-side-bar__group__row__value">{contentType}</span>
        </div>
        <div className="mi-side-bar__group__row">
          <span className="mi-side-bar__group__row__name">Размер</span>
          <span className="mi-side-bar__group__row__value">{getFileSizeDisplayFormat(fileInfo.size)}</span>
        </div>
        {!!tags && tagsKeys.length > 0 &&
          <div className="mi-side-bar__group__row">
            <span className="mi-side-bar__group__row__name">Теги</span>
            {tagsKeys.map((t) =>
              <span key={t} className="mi-side-bar__group__row__value value-tag">{t}: {tags[t]}</span>
            )}
          </div>
        }

        <div onClick={handlePreviewClick}>ПОКАЗАТЬ</div>

        {previewUrl && <div>
          <img src={previewUrl} alt="" style={{ width: '500px', height: '350px' }} />
        </div>}
      </div>
    </>
  )
}
export default FileInfoControl