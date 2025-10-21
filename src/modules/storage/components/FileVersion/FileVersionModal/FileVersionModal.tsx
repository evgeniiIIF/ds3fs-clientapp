import React from "react";
import { IconClose } from "@consta/icons/IconClose";
import { FileVersion } from "@storage/components";
import { Modal } from "@consta/uikit/Modal";
import { useObservable } from "@share/hooks";
import { objectsExplorerService } from "@storage/services";
import { UIButton } from "@UIKit";
import { useTranslation } from "react-i18next";
import "./FileVersionModal.scss";
import { BucketFileInfo } from "@storage/models";

interface FileVersionsModalProps {
  isOpen: boolean;
  selectedSingleFile: BucketFileInfo;
  onClose: () => void;
}

export const FileVersionsModal: React.FC<FileVersionsModalProps> = ({
  isOpen,
  selectedSingleFile,
  onClose,
}) => {

  const isLoadingFileVersions = useObservable<boolean>(
    objectsExplorerService.isLoadingVersion
  );
  const showModal = useObservable<boolean>(
    objectsExplorerService.showFileVersionModal
  );
  const { t } = useTranslation();

  return (
    <Modal
      isOpen={(isOpen && showModal && !isLoadingFileVersions)}
      hasOverlay
      onClickOutside={onClose}
      onEsc={onClose}
      className="modal-ui modal-ui--viewer"
    >
      <div className="modal-ui__header">
        <span className="modal-ui__header__title">{t("fileVersion.modal_title")} {selectedSingleFile.name}</span>
        <button className="ui-modal__close" onClick={onClose}>
          <IconClose view="primary" size="s" />
        </button>
      </div>
      <div className="modal-ui__body">
        <FileVersion selectedSingleFile={selectedSingleFile}/>
      </div>
      <div className="modal-ui__footer">
        <UIButton
          label={t("buttons.close")}
          onClick={onClose}
          view="ghost"
          customVariant="gray"
        />
      </div>
    </Modal>
  );
};