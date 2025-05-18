import {
  primaryTextProps,
  secondaryH3TextProps,
  secondaryTextProps,
} from "@share/textProps";
import { UIButton, UIText } from "@UIKit";
import { FC, useMemo, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import "./ConfirmDeleteObjectsDialog.scss";
import { ModalWindow } from "../../../../../../common/dialogs/modalWindow/ModalWindow";
import { IConfirmDeleteObjectsDialogProps } from "../../storageDialogTypes";

export const ConfirmDeleteObjectsDialog: FC<IConfirmDeleteObjectsDialogProps> = ({
  folders,
  files,
  onDelete,
  resolve,
}) => {
  const { t } = useTranslation();
  const foldersCount = folders?.length || 0;
  const filesCount = files?.length || 0;
  const totalCount = foldersCount || filesCount ? foldersCount + filesCount : 0;
  const [isRequestRunning, setIsRequestRunning] = useState(false);

  const singleName = useMemo<string>(() => {
    if (totalCount === 1) {
      if (files?.length) {
        return files[0];
      }
      if (folders?.length) {
        return folders[0];
      }
    }
    return "";
  }, [files, folders, totalCount]);

  const foldersWordAndCount = t("plurals.folders", {
    count: foldersCount,
  });
  const filesWordAndCount = t("plurals.files", {
    count: filesCount,
  });

  const getConfirmDeleteKey = () => {
    if (totalCount === 1) {
      return foldersCount
        ? "plurals.confirmDeleteSingleFolder"
        : "plurals.confirmDeleteSingleFile";
    }
    if (foldersCount && filesCount) {
      return "plurals.confirmDeleteBoth";
    }
    if (foldersCount) {
      return "plurals.confirmDeleteFolders";
    }
    if (filesCount) {
      return "plurals.confirmDeleteFiles";
    }
  };

  const confirmDeleteKey = getConfirmDeleteKey();

  const handleDelete = async() => {
    setIsRequestRunning(true);
    await onDelete()
      .finally(() => {
        setIsRequestRunning(false);
        resolve();
      });
  };

  return (
    <ModalWindow onClose={resolve}>
      <div className="confirm-delete-card">
        <div className="confirm-delete-card__title">
          <UIText {...secondaryH3TextProps}>{t("headers.delete")}</UIText>
        </div>
        <div className="confirm-delete-card__text">
          <Trans
            i18nKey={confirmDeleteKey}
            values={{
              name: singleName,
              folders: foldersWordAndCount,
              files: filesWordAndCount,
            }}
            components={{
              1: <UIText {...primaryTextProps} />,
              2: <UIText {...secondaryTextProps} display="inline" />,
            }}
          />
        </div>
        <ul className="confirm-delete-card__buttons">
          <li className="confirm-delete-card__button">
            <UIButton
              width="full"
              label={t("buttons.yes")}
              customVariant="green"
              onClick={handleDelete}
              loading={isRequestRunning}
            />
          </li>
          <li className="confirm-delete-card__button">
            <UIButton
              width="full"
              label={t("buttons.no")}
              customVariant="gray"
              onClick={() => resolve()}
            />
          </li>
        </ul>
      </div>
    </ModalWindow>
  );
};
