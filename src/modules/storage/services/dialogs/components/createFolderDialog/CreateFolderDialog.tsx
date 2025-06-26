import {
  secondaryH3TextProps,
  primaryTextProps,
  smallTextProps,
} from "@share/textProps";
import { UIText, UIButton, UIInput, UIIconButton, UITooltip, UILoader } from "@UIKit";
import { FC, FormEvent, useRef, useState } from "react";
import "./CreateFolderDialog.scss";
import { useTranslation } from "react-i18next";
import { textValidator, ValidationIDs } from "@share/helpers/textValidator.helper";
import { IconQuestion } from "@consta/icons/IconQuestion";
// import { useAppSelector } from "@storage/slices/store";
// import { BucketFolder, getCurrentObject } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { storageService } from "@storage/services/storage.service";
import { addFolderWithSort, BucketTreeFolder } from "@storage/models";
import { store } from "@storage/slices/store";
import { createBucketFolder } from "@storage/slices/bucketObjects/bucketObjects-action";
import { ModalWindow } from "../../../../../../common/dialogs/modalWindow/ModalWindow";
import { ICreateFolderDialogProps } from "../../storageDialogTypes";


export const CreateFolderDialog: FC<ICreateFolderDialogProps> = ({
  createFolder,
  bucketId,
  selectedFolder,
  resolve
}) => {
  // const selectedFolder = useAppSelector<BucketFolder | undefined>(getCurrentObject);
  const [folderName, setFolderName] = useState<string>("");
  const [symbolsValiditionError, setSymbolsValiditionError] = useState<boolean>(false);
  const [duplicateFolderError, setDuplicateFolderError] = useState<boolean>(false);
  const [isOpenTooltip, setIsOpenTooltip] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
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

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (folderName) {
      const folderPrefix = `${selectedFolder.prefix}${folderName}/`;
      setIsLoading(true);
      await storageService.createFolder(bucketId, folderPrefix)
        .then(res => {
          if (res.ok) {
            const createdFolder: BucketTreeFolder = {
              name: folderName,
              prefix: folderPrefix,
              folders: [],
              files: [],
            };
            const folders = [...addFolderWithSort(selectedFolder.folders, createdFolder)];
            const files = [...selectedFolder.files];
            createFolder(folderPrefix, folders, files, createdFolder);
            store.dispatch(createBucketFolder({
              prefix: folderPrefix,
              bucketName: bucketId,
              storageService
            }));
            resolve({ folderName, folderPrefix, isError: false });
          } else {
            Promise.reject();
          }
        })
        .catch(() => {
          resolve({ folderName: folderName, isError: true });
        })
        .finally(() => setIsLoading(false));
    }
  };

  const isFormValid = () => {
    return !folderName || symbolsValiditionError || duplicateFolderError;
  };
  
  const getParentFolder = (): string => {
    const prefix = selectedFolder.prefix;
    return prefix ? prefix.slice(0, -1) : t("texts.rootFolder");
  };

  const { t } = useTranslation();

  return (
    <ModalWindow isOpen={true} onClose={resolve}>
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
            onClick={() => resolve()}
            customVariant="gray"
            label={t("iconButtons.close")}
          />
          {!isLoading ? (
            <UIButton
              disabled={isFormValid()}
              customVariant="green"
              label={t("buttons.create")}
              type="submit"
            />
          ) : (
            <div className="create-folder-card__loader">
              <UILoader />
            </div>
          )}
        </div>
      </form>
    </ModalWindow>
  );
};
