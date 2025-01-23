import {
  secondaryH3TextProps,
  primaryTextProps,
  smallTextProps,
} from "@share/textProps";
import { UIText, UIButton, UIInput, UIModal, UIIconButton, UITooltip } from "@UIKit";
import { FC, useCallback, useRef, useState } from "react";
import "./CreateFolderDialog.scss";
import { useTranslation } from "react-i18next";
import { textValidator, ValidationIDs } from "@share/helpers/textValidator.helper";
import { BucketTreeFolder } from "@storage/models";
import { IconQuestion } from "@consta/icons/IconQuestion";

export interface ICreateFolderDialogProps {
  parent: string;
  isOpen: boolean;
  onClose(folderName: string): void;
  selectedFolder: BucketTreeFolder;
}

const CreateFolderDialogCore: FC<ICreateFolderDialogProps> = ({
  parent,
  onClose,
  selectedFolder,
}) => {
  const [folderName, setFolderName] = useState<string>("");
  const [symbolsValiditionError, setSymbolsValiditionError] = useState<boolean>(false);
  const [duplicateFolderError, setDuplicateFolderError] = useState<boolean>(false);
  const [isOpenTooltip, setIsOpenTooltip] = useState<boolean>(false);
  const anchorRef = useRef<HTMLDivElement>(null);

  const handleReset = () => {
    setFolderName("");
    setSymbolsValiditionError(false);
    setDuplicateFolderError(false);
  };

  const handleChangeFolderName = (value: string) => {
    setDuplicateFolderError(
      !!selectedFolder.folders.find(item => item.name.toLowerCase() === value.toLowerCase())
    );
    setSymbolsValiditionError(textValidator(value, ValidationIDs.FolderRule));
    setFolderName(value);
  };

  const close = useCallback(() => {
    onClose("");
  }, [onClose]);

  const create = () => {
    if (folderName) {
      onClose(folderName);
    }
  };

  const isFormValid = () => {
    return !folderName || symbolsValiditionError || duplicateFolderError;
  };

  const { t } = useTranslation();

  return (
    <UIModal isOpen={true} onClose={() => close()}>
      <form
        className="create-folder-card"
        onSubmit={create}
        onReset={handleReset}
      >
        <div className="create-folder-card__title">
          <UIText {...secondaryH3TextProps}>
            {t("headers.createNewFolder")}
          </UIText>
        </div>
        <div className="create-folder-card__text">
          <UIText {...primaryTextProps}>{t("texts.parentFolder")}:</UIText>
          <input 
            className="create-folder-card__text__parent-folder"
            value={parent}
            disabled
          />
        </div>
        <div className="create-folder-card__input">
          <UIInput
            value={folderName}
            onChange={(value) => handleChangeFolderName(value ?? "")}
            placeholder={t("texts.enterText")}
            onClear={handleReset}
            withClearButton={true}
          />
          <div className="create-folder-card__input__error">
            {symbolsValiditionError && (
              <>
                <UIText {...smallTextProps} view= "warning">
                  {t("texts.symbolsValidationError")}
                </UIText>
                <div ref={anchorRef}>
                  <UIIconButton 
                    iconLeft={IconQuestion}
                    onClick={() => setIsOpenTooltip(true)}
                    size="xs"
                    iconSize="s"
                  />
                </div>
                <UITooltip
                  isOpen={isOpenTooltip}
                  size='s'
                  anchorRef={anchorRef}
                  onClickOutside={() => setIsOpenTooltip(false)}
                >
                  <UIText {...primaryTextProps}>
                    {t("texts.allowedFoldersСharacters")}
                  </UIText>
                </UITooltip>
              </>
            )}
            {duplicateFolderError && (
              <UIText {...smallTextProps} view= "warning">
                {t("texts.folderDuplicate")}
              </UIText>
            )}
          </div>
        </div>
        <div className="create-folder-card__buttons">
        <UIButton
            onClick={close}
            customVariant="gray"
            label={t("iconButtons.close")}
          />
          <UIButton
            disabled={isFormValid()}
            customVariant="green"
            label={t("buttons.create")}
            type="submit"
          />
        </div>
      </form>
    </UIModal>
  );
};

export const CreateFolderDialog: FC<ICreateFolderDialogProps> = (props) => {
  return <>{props.isOpen && <CreateFolderDialogCore {...props} />}</>;
};
