import React from "react";
import { IconClose } from "@consta/icons/IconClose";
import { Modal } from "@consta/uikit/Modal";
import { UIButton } from "@UIKit";
import { useTranslation } from "react-i18next";
import { BucketFileInfo } from "@storage/models";
import { storageService } from "@storage/services";

interface ChangeFileVersionProps {
  onClose: (result: boolean) => void;
  file: BucketFileInfo;
  currentVersionIndex: number;
  changeVersion: { index: number, id: string } | undefined;
}

export const ChangeFileVersion: React.FC<ChangeFileVersionProps> = ({ onClose, file, currentVersionIndex: currentVersion, changeVersion: changeVersionId }) => {

  const { t } = useTranslation();
  const isOpen = changeVersionId ? true : false;
  const handlerChangeVersion = async (versionId: string | undefined) => {
    const response = await storageService.restoreVersion(file.bucket, file.prefix, versionId ? versionId : "");
    if (response.isSuccess) {
      onClose(true);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      hasOverlay
      onClickOutside={() => onClose(false)}
      onEsc={() => onClose(false)}
      className="modal-ui modal-confirm"
    >
      <div className="modal-ui__header">
        <span className="modal-ui__header__title">{t("fileVersion.change_version")} {file.name}</span>
        <button className="ui-modal__close" onClick={() => onClose(false)}>
          <IconClose view="primary" size="s" />
        </button>
      </div>
      <div className="modal-ui__body">
        <div className="modal-ui__body__text">
          {t("fileVersion.change_version_dialog", {
            curVersion: currentVersion,
            newVersion: changeVersionId?.index,
          })}
        </div>
      </div>
      <div className="modal-ui__footer">
        <UIButton
          label={t("buttons.no")}
          onClick={() => onClose(false)}
          view="ghost"
          customVariant="gray"
        />
        <UIButton
          label={t("buttons.yes")}
          onClick={() => handlerChangeVersion(changeVersionId?.id)}
          view="primary"
          customVariant="green"
        />
      </div>
    </Modal>
  );
};