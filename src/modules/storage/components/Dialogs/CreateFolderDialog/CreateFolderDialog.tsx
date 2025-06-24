import {
  secondaryH3TextProps,
  primaryTextProps,
  smallTextProps,
} from "@share/textProps";
import { UIText, UIButton, UIInput, UIModal, UIIconButton, UITooltip } from "@UIKit";
import { FC, FormEvent, useCallback, useRef, useState } from "react";
import "./CreateFolderDialog.scss";
import { useTranslation } from "react-i18next";
import { textValidator, ValidationIDs } from "@share/helpers/textValidator.helper";
import { IconQuestion } from "@consta/icons/IconQuestion";
import { BucketTreeFolder } from "@storage/models";
import { useAppSelector } from "@storage/slices/store";
import { BucketFolder, getCurrentObject } from "@storage/slices/bucketObjects/bucketObjects-slice";

export interface ICreateFolderDialogProps {
  isOpen: boolean;
  onClose(folderName: string): void;
  selectedFolder: BucketTreeFolder;
}

export const CreateFolderDialog: FC<ICreateFolderDialogProps> = ({
  isOpen,
  onClose,
}) => {
  const selectedFolder = useAppSelector<BucketFolder | undefined>(getCurrentObject);
  const [folderName, setFolderName] = useState<string>("");
  const [symbolsValiditionError, setSymbolsValiditionError] = useState<boolean>(false);
  const [duplicateFolderError, setDuplicateFolderError] = useState<boolean>(false);
  const [isOpenTooltip, setIsOpenTooltip] = useState<boolean>(false);
  const anchorRef = useRef<HTMLDivElement>(null);

  const resetForm = () => {
    setFolderName("");
    setSymbolsValiditionError(false);
    setDuplicateFolderError(false);
  };

  const handleChangeFolderName = (value: string) => {
    setDuplicateFolderError(
      !!selectedFolder?.folders.find(item => item.name.toLowerCase() === value.toLowerCase())
    );
    setSymbolsValiditionError(textValidator(value, ValidationIDs.FolderRule));
    setFolderName(value);
  };

  const close = useCallback(() => {
    onClose("");
    resetForm();
  }, [onClose]);

  const create = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (folderName) {
      onClose(folderName);
      resetForm();
    }
  };

  const isFormValid = () => {
    return !folderName || symbolsValiditionError || duplicateFolderError;
  };
  
  const getParentFolder = (): string => {
    const prefix = selectedFolder?.prefix;
    return prefix ? prefix.slice(0, -1) : t("texts.rootFolder");
  };

  const { t } = useTranslation();

  return (
    <UIModal isOpen={isOpen} onClose={() => close()}>
      <form
        className="create-folder-card"
        onSubmit={create}
        onReset={resetForm}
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
            value={getParentFolder()}
            disabled
          />
        </div>
        <div className="create-folder-card__input">
          <UIInput
            value={folderName}
            onChange={(value) => handleChangeFolderName(value ?? "")}
            placeholder={t("texts.enterText")}
            onClear={resetForm}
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
