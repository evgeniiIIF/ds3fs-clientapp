import React from "react";
import { IconClose } from "@consta/icons/IconClose";
import { FileVersion } from "@storage/components";
import { Modal } from "@consta/uikit/Modal";
import { useObservable } from "@share/hooks";
import { ExplorerFileContent, objectsExplorerService } from "@storage/services";
import { UIButton } from "@UIKit";
import { useTranslation } from "react-i18next";
import "./FileVersionModal.scss";

interface FileVersionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FileVersionsModal: React.FC<FileVersionsModalProps> = ({
  isOpen,
  onClose,
}) => {

  const isLoadingFileVersions = useObservable<boolean>(
    objectsExplorerService.isLoadingVersion
  );
  const showModal = useObservable<boolean>(
    objectsExplorerService.showFileVersionModal
  );
  const file = useObservable<ExplorerFileContent | undefined>(objectsExplorerService.selectedSingleFile);
  const selectedFileVersion = file?.fileInfo;
  const { t } = useTranslation();

  return (
    <Modal
      isOpen={(isOpen && showModal && !isLoadingFileVersions)}
      hasOverlay
      onClickOutside={onClose}
      onEsc={onClose}
      className="modal-ui"
    >
      <div className="modal-ui__header">
        <span className="modal-ui__header__title">{t("fileVersion.modal_title")} {selectedFileVersion?.name}</span>
        <button className="ui-modal__close" onClick={onClose}>
          <IconClose view="primary" size="s" />
        </button>
      </div>
      <div className="modal-ui__body">
        <FileVersion />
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