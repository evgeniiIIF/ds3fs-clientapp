import {
  secondaryH3TextProps,
  secondaryTextProps,
  primaryTextProps,
} from "@share/textProps";
import { UIText, UIButton, UIInput, UIModal } from "@UIKit";
import { FC, useCallback, useState } from "react";
import "./CreateFolderDialog.scss";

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

  return (
    <UIModal isOpen={true} onClose={() => close()}>
      <div className="create-folder-card">
        <div className="create-folder-card__title">
          <UIText {...secondaryH3TextProps}>Создание новой папки</UIText>
        </div>
        <div className="create-folder-card__text">
          <UIText {...primaryTextProps}>Родительская папка:</UIText>
          <UIText {...secondaryTextProps}>{parent}</UIText>
        </div>
        <div className="create-folder-card__input">
          <UIInput
            value={folderName}
            onChange={(e) => setFolderName(e ?? "")}
            placeholder="Введите текст"
          />
        </div>
        <div className="create-folder-card__buttons">
          <UIButton
            onClick={create}
            disabled={!folderName}
            customVariant="green"
            label="Создать"
          />
          <UIButton
            onClick={() => setFolderName("")}
            customVariant="gray"
            label="Очистить"
          />
        </div>
      </div>
    </UIModal>
  );
};

export const CreateFolderDialog: FC<ICreateFolderDialogProps> = (props) => {
  return <>{props.isOpen && <CreateFolderDialogCore {...props} />}</>;
};
