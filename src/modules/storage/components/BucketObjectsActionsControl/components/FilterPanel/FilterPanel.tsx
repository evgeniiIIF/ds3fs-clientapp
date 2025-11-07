import { IconSearchStroked } from "@consta/icons/IconSearchStroked";
import { IconAdd } from "@consta/icons/IconAdd";
import { IconRevert } from "@consta/icons/IconRevert";
import { DatePicker } from "@consta/uikit/DatePicker";
import { Select } from "@consta/uikit/Select";
import { UIInput, UIText } from "@UIKit";
import { FC, FormEvent, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChipsItem } from "@consta/uikit/Chips";
import { TextField, TextFieldPropValue } from "@consta/uikit/TextField";
import { primaryTextProps } from "@share/textProps";
import { useDatePickerLocale } from "@share/index";
import { getEndDayDate } from "@share/helpers";
import { Button } from "@consta/uikit/Button";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { clearSearch, toggleFilterPanel } from "@storage/slices/bucketObjects/bucketObjects-action";
import { initialBucketObjectsState } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { FileSizeType, ISearchParams, pageNumberDefault } from "@storage/slices/bucketObjects/bucketObjects-types";
import { ReactComponent as IconFile } from "../../../../../../assets/images/file.svg";
import { ReactComponent as IconTag } from "../../../../../../assets/images/tag.svg";
import { ReactComponent as IconClose } from "../../../../../../assets/images/close.svg";
import { ReactComponent as IconCalendar } from "../../../../../../assets/images/calendar.svg";
import "./FilterPanel.scss";

interface TagsItemView {
  tagValue: string;
}

interface ExtensionFileItemView {
  extensionValue: string;
}

type SizeTypes = {
  id: FileSizeType,
  label: string,
}

interface FilterPanelProps {
  onSearch: (params: ISearchParams) => void;
}

export const FilterPanel: FC<FilterPanelProps> = ({
  onSearch
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { params } = useAppSelector(state => state.bucketObjects.search);
  const locale = useDatePickerLocale();

  const sizeTypes = useMemo((): SizeTypes[] => {
    const sizeTypes: SizeTypes[] = [
      {
        id: FileSizeType.Bytes,
        label: t("measure.B"),
      },
      {
        id: FileSizeType.KB,
        label: t("measure.KB"),
      },
      {
        id: FileSizeType.MB,
        label: t("measure.MB"),
      },
      {
        id: FileSizeType.GB,
        label: t("measure.GB"),
      },
    ];

    return sizeTypes;
  }, [t]);

  const [searchObject, setSearchObject] = useState<ISearchParams>(params);
  const [tagValue, setTagValue] = useState<string>("");
  const [extensionValue, setExtensionValue] = useState<string>("");
  const [tagDuplicateError, setTagDuplicateError] = useState<boolean>(false);
  const [extensionDuplicateError, setExtensionDuplicateError] = useState<boolean>(false);

  const changeField = (param: Partial<ISearchParams>) => {
    const sanitizedParam = Object.fromEntries(
      Object.entries(param).map(([key, value]) => [key, value === null ? undefined : value])
    ) as Partial<ISearchParams>;

    setSearchObject(prev => ({
      ...prev,
      ...sanitizedParam,
    }));
  };

  const handleSelectSizeType = (value: SizeTypes | null) => {
    if (value) {
      changeField({ fileSizeType: value?.id });
    };
  };

  const handleAddTag = () => {
    if (tagValue && !tagDuplicateError) {
      const tagNames = [tagValue];
      if (searchObject.tagNames) {
        tagNames.unshift(...searchObject.tagNames);
      }
      changeField({ tagNames });
      setTagValue("");
    }
  };

  const handleChangeTag = (value: string) => {
    setTagDuplicateError(!!tagsItemsView.find(item => item.tagValue === value));
    setTagValue(value);
  };

  const handleDeleteTags = (value: TagsItemView) => {
    const newValue = searchObject.tagNames?.filter(item => item !== value.tagValue);
    changeField({
      tagNames: newValue
    });
    setTagDuplicateError(!!newValue?.find(item => item === value.tagValue));
  };

  const handleAddExtension = () => {
    if (extensionValue && !extensionDuplicateError) {
      const resultString = extensionValue.startsWith(".") ? extensionValue : "." + extensionValue;
      const extensionFiles = [resultString];
      if (searchObject.extensionFiles) {
        extensionFiles.unshift(...searchObject.extensionFiles);
      }
      changeField({ extensionFiles: extensionFiles });
      setExtensionValue("");
    }
  };

  const handleChangeExtension = (value: string) => {
    const resultString = (value.startsWith(".") || !value.length) ? value : "." + value;
    setExtensionDuplicateError(!!extensionItemsView.find(item => item.extensionValue === value));
    setExtensionValue(resultString);
  };

  const handleDeleteExtension = (value: ExtensionFileItemView) => {
    const newValue = searchObject.extensionFiles?.filter(item => item !== value.extensionValue);
    changeField({
      extensionFiles: newValue
    });
    setExtensionDuplicateError(!!newValue?.find(item => item === value.extensionValue));
  };

  const resetForm = () => {
    dispatch(clearSearch());
    setSearchObject(initialBucketObjectsState.search.params);
    setExtensionValue("");
    setTagValue("");
  };

  const handleInputKeyDown = (
    e: React.KeyboardEvent<Element>,
    addValue: () => void
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addValue();
    }
  };

  const handleOnSearch = (e: FormEvent) => {
    e.preventDefault();

    const newSearchObject: ISearchParams = { ...searchObject };
    if (tagValue && !tagDuplicateError) {
      newSearchObject.tagNames = [...newSearchObject.tagNames ?? [], tagValue];
    }
    if (extensionValue && !extensionDuplicateError) {
      newSearchObject.extensionFiles = [...newSearchObject.extensionFiles ?? [], extensionValue];
    }

    onSearch({
      ...newSearchObject,
      pageNumber: pageNumberDefault,
    });
  };

  const tagsItemsView = useMemo<TagsItemView[]>(() => {
    const tags = searchObject.tagNames?.map(tag => ({
      tagValue: tag
    }));
    return tags ?? [];
  }, [searchObject.tagNames]);

  const extensionItemsView = useMemo<ExtensionFileItemView[]>(() => {
    const extension = searchObject.extensionFiles?.map(extension => ({
      extensionValue: extension
    }));
    return extension ?? [];
  }, [searchObject.extensionFiles]);


  const getNumberValue = (value: string | null): number | undefined => {
    const numberValue = Number(value ?? undefined);
    return isNaN(numberValue) ? undefined : numberValue;
  };

  return (
    <form className="filter-panel"
      onSubmit={handleOnSearch}
      onReset={resetForm}
    >
      <button className="ui-modal__close" onClick={() => dispatch(toggleFilterPanel(false))}>
        <IconClose view="primary" size="s" />
      </button>

      <div className="filter-panel__body">
        <div className="filter-panel__container">
          <div className="filter-panel__action">
            <span className="filter-panel__action__title">{t("headers.uploadDate")}</span>
            <div className="filter-panel__date-fields">
              <DatePicker
                leftSide={t("search.from")}
                placeholder=""
                rightSide={IconCalendar}
                iconSize="m"
                type="date"
                value={searchObject.createdDateStart}
                onChange={(date) => changeField({ createdDateStart: date ?? undefined })}
                maxDate={new Date()}
                withClearButton
                locale={locale}
              />
              <DatePicker
                leftSide={t("search.before")}
                placeholder=""
                rightSide={IconCalendar}
                iconSize="m"
                type="date"
                value={searchObject.createdDateEnd}
                onChange={(date) => changeField({ createdDateEnd: date ? getEndDayDate(date) : undefined })}
                maxDate={new Date()}
                withClearButton
                locale={locale}
              />
            </div>
          </div>
          <div className="filter-panel__action">
            <span className="filter-panel__action__title">{t("headers.fileSize")}</span>
            <div className="filter-panel__file-size-fields">
              <TextField
                leftSide={t("search.from")}
                placeholder="0"
                min={0}
                value={searchObject.fileSizeStart?.toString() ?? ""}
                onChange={(value: TextFieldPropValue) => {
                  changeField({ fileSizeStart: getNumberValue(value) });
                }}
                type="number"
                incrementButtons={false}
                withClearButton
              />
              <TextField
                leftSide={t("search.before")}
                placeholder="1000"
                min={0}
                value={searchObject.fileSizeEnd?.toString() ?? ""}
                onChange={(value: TextFieldPropValue ) => {
                  changeField({ fileSizeEnd: getNumberValue(value) });
                }}
                type="number"
                incrementButtons={false}
                withClearButton
              />
              <Select
                items={sizeTypes}
                value={sizeTypes.find(type => type.id === searchObject.fileSizeType)}
                onChange={(value) => handleSelectSizeType(value)}
                dropdownClassName="select-dropdown"
                renderValue={(value) => <>{value.item.label}</>}
              />
            </div>
          </div>
          <div className="filter-panel__action">
            <span className="filter-panel__action__title">
              {t("headers.fileType")}
              <IconFile />
            </span>
            <div className="filter-panel__input">
              <UIInput
                placeholder={t("texts.pressEnter")}
                value={extensionValue}
                onChange={(value) => handleChangeExtension(value ?? "")}
                onKeyDown={(e) => handleInputKeyDown(e, handleAddExtension)}
                withClearButton
              />
              <Button
                className="filter-panel__input__button"
                onlyIcon
                disabled={extensionDuplicateError}
                view="ghost"
                iconRight={IconAdd}
                size="s"
                form="round"
                onClick={handleAddExtension}
              />
              {extensionDuplicateError && (
                <UIText {...primaryTextProps} view="warning">
                  {t("search.extensionDuplicate")}
                </UIText>
              )}
            </div>
          </div>
          <div className="filter-panel__action">
            <span className="filter-panel__action__title">
              {t("headers.searchTags")}
              <IconTag />
            </span>
            <div className="filter-panel__input">
              <UIInput
                value={tagValue}
                placeholder={t("texts.pressEnter")}
                onChange={(value) => handleChangeTag(value ?? "")}
                onKeyDown={(e) => handleInputKeyDown(e, handleAddTag)}
                withClearButton
              />
              <Button
                className="filter-panel__input__button"
                onlyIcon
                disabled={tagDuplicateError}
                view="clear"
                iconRight={IconAdd}
                size="s"
                form="round"
                onClick={handleAddTag}
              />
              {tagDuplicateError && (
                <UIText {...primaryTextProps} view="warning">
                  {t("search.tagDuplicate")}
                </UIText>
              )}
            </div>
          </div>
        </div>
        {(!!extensionItemsView.length || !!tagsItemsView.length) && (
          <div className="filter-panel__chips">
            <div className="filter-panel__chips__group">
              {extensionItemsView.map((item, key) => {
                return (
                  <div className="filter-panel__chips-wrapper" key={`extension${item.extensionValue}`}>
                    {!key && <IconFile />}
                    <ChipsItem
                      label={item.extensionValue}
                      iconRight={IconClose}
                      onRightIconClick={() => handleDeleteExtension(item)}
                      size="s"
                    />
                  </div>
                );
              })}
            </div>
            <div className="filter-panel__chips__group">
              {tagsItemsView.map((item, key) => {
                return (
                  <div className="filter-panel__chips-wrapper" key={`tag${item.tagValue}`}>
                    {!key && <IconTag />}
                    <ChipsItem
                      label={item.tagValue}
                      iconRight={IconClose}
                      onRightIconClick={() => handleDeleteTags(item)}
                      size="s"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <div className="filter-panel__footer">
        <Button
          className="filter-panel__footer__close-btn"
          iconLeft={IconRevert}
          view="clear"
          iconSize="xs"
          label={t("buttons.clear")}
          type="reset"
          size="s"
          form="round"
        />
        <Button
          iconLeft={IconSearchStroked}
          iconSize="s"
          label={t("buttons.find")}
          type="submit"
          view="primary"
          size="s"
          form="round"
        />
      </div>
    </form>
  );
};
