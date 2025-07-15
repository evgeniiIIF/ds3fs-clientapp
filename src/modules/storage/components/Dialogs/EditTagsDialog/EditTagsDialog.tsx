import { IconClose } from "@consta/icons/IconClose";
import { IconQuestion } from "@consta/icons/IconQuestion";
import { ChipsItem, } from "@consta/uikit/Chips";
import {
  primaryTextProps,
  secondaryH3TextProps,
  secondaryTextProps,
} from "@share/textProps";
import { UIButton, UIIconButton, UIInput, UIModal, UIText, UITooltip } from "@UIKit";
import { FC, FormEvent, MouseEvent, useEffect, useMemo, useRef, useState } from "react";
import "./EditTagsDialog.scss";
import { useTranslation } from "react-i18next";
import { BucketFileInfo } from "@storage/models";
import { tagsService } from "@storage/services/tags.service";
import { textValidator, ValidationIDs } from "@share/helpers/textValidator.helper";
import { TagModel } from "@storage/models/tag.model";
import { useBucketName } from "@storage/hooks/useBucket";
import { useUserActions } from "@storage/hooks/useUserActions";
import { getPathNameByFilePrefix } from "@share/helpers";

interface EditTagsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  fileInfo: BucketFileInfo;
  onTagsChange: (tags: TagModel[]) => void;
}

interface TagItemView {
  id: string;
  value: string;
}

export const EditTagsDialog: FC<EditTagsDialogProps> = ({
  isOpen,
  onClose,
  fileInfo,
  onTagsChange
}) => {
  const { t } = useTranslation();

  const bucketName = useBucketName();

  const [tagValue, setTagValue] = useState<string>("");
  const [disabledTagInput, setDisabledTagInput] = useState<boolean>(false);
  const [tagSymbolsValidityError, setTagSymbolsValidityError] = useState<boolean>(false);
  const [tagDuplicateError, setTagDuplicateError] = useState<boolean>(false);
  const [selectedTag, setSelectedTag] = useState<TagItemView | null>(null);
  const [isOpenTooltip, setIsOpenTooltip] = useState<boolean>(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const [deleteButtonVisibility, setDeleteTagsButtonVisibility] = useState<boolean>(false);

  const userActions = useUserActions(getPathNameByFilePrefix(fileInfo.prefix));
  
  const resetForm = () => {
    setTagValue("");
    setTagSymbolsValidityError(false);
    setTagDuplicateError(false);
    setDisabledTagInput(false);
    setSelectedTag(null);
  };

  useEffect(() => {    
    setDeleteTagsButtonVisibility(userActions.deleteTags);
  }, [userActions]);  

  const handleSetTags = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = await tagsService.setTags(bucketName, fileInfo.prefix, fileInfo.id, tagValue, selectedTag ? selectedTag.id : undefined);
    if (result.id) {
      if (selectedTag) {
        const tagIndex = fileInfo.tags.findIndex(tag => tag.id === selectedTag.id);
        if (tagIndex !== -1) {
          fileInfo.tags[tagIndex] = { ...fileInfo.tags[tagIndex], value: tagValue, key: tagValue };
        }
      } else {
      fileInfo.tags.push({ id: result.id, value: tagValue, key: tagValue });
      }
      onTagsChange([...fileInfo.tags]);
      resetForm();
    }
  };

  const handleChangeTagValue = (value: string) => {
    setTagSymbolsValidityError(textValidator(value, ValidationIDs.TagRule));
    setTagDuplicateError(
      !!tagsItemsView.find(item => item.value.toLowerCase() === value.toLowerCase())
    );
    setTagValue(value);
  };

  const handleDeleteTags = async (item: TagItemView, e: MouseEvent) => {    
    e.preventDefault();
    e.stopPropagation();

    const result = await tagsService.deleteTags([item.id], bucketName, fileInfo.prefix);
    if (result.isSuccess) {
      const updateTags = fileInfo.tags.filter(t => t.id !== item.id);
      onTagsChange([...updateTags]);
      if (item.value === tagValue) {
        resetForm();
      }
    }
  };

  const handleClickTag = (tag: TagItemView) => {
    resetForm();
    setSelectedTag(tag);
    setTagValue(tag.value);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleCancelClick = () => {
    resetForm();
  };

  const isFormValid = () => {
    return !!tagValue && !tagSymbolsValidityError && !tagDuplicateError;
  };

  const tagsItemsView = useMemo<TagItemView[]>(() => {
    return fileInfo.tags.map(tag => ({
      id: tag.id,
      value: tag.value
    }));
  }, [fileInfo?.tags]);

  useEffect(() => {
    setDisabledTagInput((fileInfo?.tags ?? []).length >= 10);
  }, [fileInfo?.tags]);

  return (
    <UIModal isOpen={isOpen} onClose={handleClose}>
      <form
        className="edit-tags-dialog"
        onSubmit={handleSetTags}
        onReset={resetForm}
      >
        <div className="edit-tags-dialog__body">
          <div className="edit-tags-dialog__title">
            <UIText {...secondaryH3TextProps}>{t("texts.editTags")}</UIText>
          </div>
          <div className="edit-tags-dialog__subtitle">
            <UIText {...secondaryTextProps}>
              <UIText {...primaryTextProps} display="inline">
                {t("texts.tagsFor")}
              </UIText>
              {` ${fileInfo.name}`}
            </UIText>
          </div>
          <div className="edit-tags-dialog__tags">
            <div className="edit-tags-dialog__tags-title">
              <UIText {...primaryTextProps}>{t("texts.currentTags")}</UIText>
              <UIText {...primaryTextProps}>{`${tagsItemsView.length} / 10`}</UIText>
            </div>
            <div className="edit-tags-dialog__tags-items">
              {tagsItemsView.map(item => {
                return (
                  <ChipsItem
                    key={item.value}
                    label={item.value}
                    onClick={() => handleClickTag(item)}
                    iconRight={deleteButtonVisibility ? IconClose : undefined}
                    onRightIconClick={(e) => handleDeleteTags(item, e)}
                    size="s"
                    active={item.value === selectedTag?.value}
                    interactive
                  />
                );
              })}
            </div>
          </div>
          <div className="edit-tags-dialog__inputs">
            <div className="edit-tags-dialog__input-label">
              <UIInput
                value={tagValue}
                onChange={(value) => handleChangeTagValue(value ?? "")}
                label={t("texts.tagLabel")}
                disabled={disabledTagInput}
                status={tagSymbolsValidityError ? "warning" : undefined}
              />
              <div className="edit-tags-dialog__buttons">
                {selectedTag ?
                  <>
                    <UIButton
                      label={t("buttons.cancel")}
                      onClick={handleCancelClick}
                    />
                    <UIButton
                      label={t("buttons.toChange")}
                      type="submit"
                      disabled={!isFormValid() || selectedTag?.value === tagValue}
                      customVariant="green"
                    />
                  </> :
                  <>
                    <UIButton
                      label={t("buttons.clear")}
                      type="reset"
                      disabled={!tagValue}
                    />
                    <UIButton
                      label={t("buttons.add")}
                      type="submit"
                      disabled={!isFormValid()}
                      customVariant="green"
                    />
                  </>
                }
              </div>
            </div>
            <div className="edit-tags-dialog__input-error">
              {tagSymbolsValidityError && (
                <>
                  <UIText {...primaryTextProps} view="warning" >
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
                    style={{ zIndex: 1 }}
                    size='s'
                    anchorRef={anchorRef}
                    onClickOutside={() => setIsOpenTooltip(false)}
                  >
                    <UIText {...primaryTextProps}>
                      {t("texts.allowedTagsСharacters")}
                    </UIText>
                  </UITooltip>
                </>
              )}
              {tagDuplicateError && (
                <UIText {...primaryTextProps} view="warning">
                  {t("texts.tagDuplicate")}
                </UIText>
              )}
              {disabledTagInput && (
                <UIText {...primaryTextProps} view="warning">
                  {t("texts.tagsLimitReached")}
                </UIText>
              )}
            </div>
          </div>
        </div>
        <div className="edit-tags-dialog__footer">
          <UIButton
            label={t("buttons.close")}
            onClick={handleClose}
          />
        </div>
      </form>
    </UIModal>
  );
};
