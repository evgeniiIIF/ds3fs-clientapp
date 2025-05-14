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

interface EditTagsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  fileInfo: BucketFileInfo;
  onTagsChange: (tags: Record<string, string>) => void;
}

interface TagsItemView {
  tagValue: string;
}

export const EditTagsDialog: FC<EditTagsDialogProps> = ({
  isOpen,
  onClose,
  fileInfo,
  onTagsChange,
}) => {
  const { t } = useTranslation();

  const [tagValue, setTagValue] = useState<string>("");
  const [disabledTagInput, setDisabledTagInput] = useState<boolean>(false);
  const [tagSymbolsValidityError, setTagSymbolsValidityError] = useState<boolean>(false);
  const [tagDuplicateError, setTagDuplicateError] = useState<boolean>(false);
  const [selectedTag, setSelectedTag] = useState<TagsItemView | null>(null);
  const [isOpenTooltip, setIsOpenTooltip] = useState<boolean>(false);
  const anchorRef = useRef<HTMLDivElement>(null);

  const resetForm = () => {
    setTagValue("");
    setTagSymbolsValidityError(false);
    setTagDuplicateError(false);
    setDisabledTagInput(false);
    setSelectedTag(null);
  };

  const handleSetTags = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = await tagsService.setTags(fileInfo.bucket, fileInfo.fullName, {
      [tagValue]: tagValue,
    });
    if (result.isSuccess) {
      const updateTags = fileInfo.tags;
      updateTags[tagValue] = tagValue;
      onTagsChange(updateTags);
      resetForm();
    }
  };

  const handleChangeTagValue = (value: string) => {
    setTagSymbolsValidityError(textValidator(value, ValidationIDs.TagRule));
    setTagDuplicateError(
      !!tagsItemsView.find(item => item.tagValue.toLowerCase() === value.toLowerCase())
    );
    setTagValue(value);
  };

  const handleDeleteTags = async (item: TagsItemView, e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const result = await tagsService.deleteTags(fileInfo.bucket, fileInfo.fullName, {
      [item.tagValue]: item.tagValue,
    });
    if (result.isSuccess) {
      const updateTags = fileInfo.tags;
      delete updateTags[item.tagValue];
      onTagsChange(updateTags);
      if (item.tagValue === tagValue) {
        resetForm();
      }
    }
  };

  const handleClickTag = (value: TagsItemView) => {
    resetForm();
    setSelectedTag(value);
    setTagValue(value.tagValue);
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

  const tags = Object.keys(fileInfo.tags);

  const tagsItemsView = useMemo<TagsItemView[]>(() => {
    return tags.map(key => ({
      tagValue: key
    }));
  }, [tags]);

  useEffect(() => {
    setDisabledTagInput(tags.length >= 10);
  }, [tags]);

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
                    key={item.tagValue}
                    label={item.tagValue}
                    onClick={() => handleClickTag(item)}
                    iconRight={IconClose}
                    onRightIconClick={(e) => handleDeleteTags(item, e)}
                    size="s"
                    active={item.tagValue === selectedTag?.tagValue}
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
                      disabled={!isFormValid() || selectedTag?.tagValue === tagValue}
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
