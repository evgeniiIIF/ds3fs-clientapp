import React, { useEffect, useState } from "react";
import { IconClose } from "@consta/icons/IconClose";
import { Modal } from "@consta/uikit/Modal";
import { FileViewer, UILoader } from "@UIKit";
import { BucketFileInfo } from "@storage/models";
import { PreviewProviderFactory } from "@storage/providers/PreviewProviderFactory";

interface ChangeFileVersionProps {
  onClose: (result: boolean) => void;
  version?: string;
  file: BucketFileInfo;
  openFullscreen:  (previewUrl: string, mimeType: string, fileInfo: BucketFileInfo) => void
}

export const FileViewModal: React.FC<ChangeFileVersionProps> = ({ onClose, file, openFullscreen, version }) => {

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isShow, setIsShow] = useState<boolean>(false);

  const handleGetPreviewUrl = async () => {
    const provider = PreviewProviderFactory.getProvider(file.metadata["Content-Type"]);
    if (provider) {
      setLoading(true);
      const url = await provider.getPreviewUrl(file, version);
      setPreviewUrl(url);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (version) {
      handleGetPreviewUrl();
      setIsShow(true);
    } else {
      setIsShow(false);
    }
  }, [version]);

  return (
    <Modal
      isOpen={isShow}
      hasOverlay
      onClickOutside={() => onClose(false)}
      onEsc={() => onClose(false)}
      className="modal-ui"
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
            <FileViewer previewUrl={previewUrl} fileInfo={file} openFullScreen={openFullscreen} />
          </div>
          <div className="modal-ui__footer">
          </div>
        </>
      }
    </Modal>
  );
};