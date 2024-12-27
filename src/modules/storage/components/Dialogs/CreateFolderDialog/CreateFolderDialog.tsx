import {
  secondaryH3TextProps,
  secondaryTextProps,
  primaryTextProps,
} from "@share/textProps";
import { UIText, UIButton, UIInput, UIModal } from "@UIKit";
import { FC, useCallback, useState } from "react";
import "./CreateFolderDialog.scss";
import { useTranslation } from "react-i18next";

export interface ICreateFolderDialogProps {
  parent: string;
  isOpen: boolean;
  onClose(folderName: string): void;
}

const CreateFolderDialogCore: FC<ICreateFolderDialogProps> = ({
  parent,
  onClose,
}) => {
  const [folderName, setFolderName] = useState<string>("");

  const close = useCallback(() => {
    onClose("");
  }, [onClose]);

  const create = () => {
    if (folderName) {
      onClose(folderName);
    }
  };

  const { t } = useTranslation();

  return (
    <UIModal isOpen={true} onClose={() => close()}>
      <div className="create-folder-card">
        <div className="create-folder-card__title">
          <UIText {...secondaryH3TextProps}>
            {t("headers.createNewFolder")}
          </UIText>
        </div>
        <div className="create-folder-card__text">
          <UIText {...primaryTextProps}>{t("texts.parentFolder")}:</UIText>
          <UIText {...secondaryTextProps}>{parent}</UIText>
        </div>
        <div className="create-folder-card__input">
          <UIInput
            value={folderName}
            onChange={(e) => setFolderName(e ?? "")}
            placeholder={t("texts.enterText")}
          />
        </div>
        <div className="create-folder-card__buttons">
          <UIButton
            onClick={create}
            disabled={!folderName}
            customVariant="green"
            label={t("buttons.create")}
          />
          <UIButton
            onClick={() => setFolderName("")}
            customVariant="gray"
            label={t("buttons.clear")}
          />
        </div>
      </div>
    </UIModal>
  );
};

export const CreateFolderDialog: FC<ICreateFolderDialogProps> = (props) => {
  return <>{props.isOpen && <CreateFolderDialogCore {...props} />}</>;
};
