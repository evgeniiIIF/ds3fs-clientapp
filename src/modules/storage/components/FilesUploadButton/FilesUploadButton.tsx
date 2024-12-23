import { IconRing } from "@consta/icons/IconRing";
import { UploadFile, UploadFileState } from "@modules/models";
import { uploadFileService } from "@modules/services";
import { useObservable } from "@share/hooks";
import { UIIconButton } from "@UIKit";
import { FC, useEffect, useState } from "react";
import "./FilesUploadButton.scss";

export type IFilesUploadButtonProps = object;

interface UploadStates {
  hasActive: boolean;
  hasErrors: boolean;
}

export const FilesUploadButton: FC<IFilesUploadButtonProps> = () => {
  const uploads = useObservable<UploadFile[]>(uploadFileService.uploads);
  const [uploadStates, setUploadStates] = useState<UploadStates>({
    hasActive: false,
    hasErrors: false,
  });

  useEffect(() => {
    setUploadStates({
      hasActive: uploads.some((t) => t.state === UploadFileState.Progress),
      hasErrors: uploads.some((t) => t.state === UploadFileState.Error),
    });
  }, [uploads]);

  const showUploadingPanel = useObservable<boolean>(
    uploadFileService.showUploadingPanel
  );
  const handleClick = () => {
    uploadFileService.setUploadingPanelState(!showUploadingPanel);
  };

  return (
    <div className="upload-button" onClick={() => handleClick()}>
      <div className="upload-button__button">
        <UIIconButton iconLeft={IconRing} />
      </div>
      <div className="upload-button__state">
        {uploadStates.hasActive && !uploadStates.hasErrors && (
          <div className="success"></div>
        )}
        {uploadStates.hasErrors && <div className="danger"></div>}
        {!uploadStates.hasErrors && !uploadStates.hasActive && (
          <div className="no-active"></div>
        )}
      </div>
    </div>
  );
};
