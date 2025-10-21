import React, { Dispatch, SetStateAction, useCallback, useEffect, useState } from "react";
import { IconClose } from "@consta/icons/IconClose";
import { Modal } from "@consta/uikit/Modal";
import { FileViewer, UILoader } from "@UIKit";
import { BucketFileInfo } from "@storage/models";
import { PreviewProviderFactory } from "@storage/providers/PreviewProviderFactory";
import { DocViewerModel } from "@storage/models/docViewer.model";
import { UplaodFileOptionsEnum } from "@storage/services";
import "./FileViewModal.scss";

interface ChangeFileVersionProps {
  onClose: (result: boolean) => void;
  showDocFullscreenDialog: (
    previewUrl: string,
    fileInfo: BucketFileInfo,
    mimeType: string,
    docViewerModel: DocViewerModel,
    content: string | undefined,
    setContent: Dispatch<SetStateAction<string | undefined>>
  ) => Promise<void>;
  showSaveConflictDialog: (handleSave: (option: UplaodFileOptionsEnum) => void) => Promise<void>;
  showUnsavedChangesDialog: (handleSave: (option: UplaodFileOptionsEnum) => Promise<void>) => Promise<boolean>;
  version?: string;
  file: BucketFileInfo;
}

export const FileViewModal: React.FC<ChangeFileVersionProps> = ({
  onClose,
  showDocFullscreenDialog,
  showSaveConflictDialog,
  showUnsavedChangesDialog,
  file,
  version
}) => {

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isShow, setIsShow] = useState<boolean>(false);

  const handleGetPreviewUrl = useCallback(async () => {
    const provider = PreviewProviderFactory.getProvider(file.contentType, file.extension);
    if (provider) {
      setLoading(true);
      const url = await provider.getPreviewUrl(file, version);
      setPreviewUrl(url);
      setLoading(false);
    }
  }, [file, version]);

  useEffect(() => {
    if (version) {
      handleGetPreviewUrl();
      setIsShow(true);
    } else {
      setIsShow(false);
    }
  }, [version, handleGetPreviewUrl]);

  return (
    <Modal
      isOpen={isShow}
      hasOverlay
      onClickOutside={() => onClose(false)}
      onEsc={() => onClose(false)}
      className="modal-ui modal-ui--viewer"
    >
      {loading ?
        <>
          <UILoader />
        </>
        :
        <>
          <div className="modal-ui__header">
            <span className="modal-ui__header__title">{file.name}</span>
            <button className="ui-modal__close" onClick={() => onClose(false)}>
              <IconClose view="primary" size="s" />
            </button>
          </div>
          <div className="modal-ui__body">
              <FileViewer
                previewUrl={previewUrl}
                fileInfo={file}
                showDocFullscreenDialog={showDocFullscreenDialog}
                showSaveConflictDialog={showSaveConflictDialog}
                showUnsavedChangesDialog={showUnsavedChangesDialog}
              />
          </div>
          <div className="modal-ui__footer">
          </div>
        </>
      }
    </Modal>
  );
};