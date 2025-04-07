import { IconSearchStroked } from "@consta/icons/IconSearchStroked";
import { IconAdd } from "@consta/icons/IconAdd";
import { IconRevert } from "@consta/icons/IconRevert";
import { DatePicker } from "@consta/uikit/DatePicker"
import { Select } from "@consta/uikit/Select"
import { UIInput, UIText } from "@UIKit"
import {  Dispatch, FC, SetStateAction, useMemo, useState } from "react"
import "./FilterPanel.scss"
import { useTranslation } from "react-i18next"
import { ChipsItem } from "@consta/uikit/Chips"
import { TextField } from "@consta/uikit/TextField";
import { primaryTextProps } from "@share/textProps";
import { SearchObjectModel, FileSizeType, fileSizeTypeNames } from "@storage/services/search.service";
import { Button } from "@consta/uikit/Button";
import { ReactComponent as  IconFile } from "../../../../../../assets/images/file.svg";
import { ReactComponent as  IconTag } from "../../../../../../assets/images/tag.svg";
import { ReactComponent as  IconClose } from "../../../../../../assets/images/close.svg";
import { ReactComponent as  IconCalendar } from "../../../../../../assets/images/calendar.svg";

interface TagsItemView {
  tagValue: string;
}

interface ExtensionFileItemView {
  extensionValue: string;
}

type SizeTypes = {
  label: string,
  id: FileSizeType,
}

interface FilterPanelProps {
  setSearchObject: Dispatch<SetStateAction<SearchObjectModel>>;
  searchObject: SearchObjectModel;
  onSearch: (searchObject: SearchObjectModel) => void;
}

const sizeTypes: SizeTypes[] = [
  {
    label: fileSizeTypeNames[FileSizeType.Bytes],
    id: FileSizeType.Bytes,
  },
  {
    label: fileSizeTypeNames[FileSizeType.KB],
    id: FileSizeType.KB,
  },
  {
    label: fileSizeTypeNames[FileSizeType.MB],
    id: FileSizeType.MB,
  },
  {
    label: fileSizeTypeNames[FileSizeType.GB],
    id: FileSizeType.GB,
  },
];

export const FilterPanel: FC<FilterPanelProps> = ({
  setSearchObject,
  searchObject,
  onSearch
}) => {
  const { t } = useTranslation();

  const [tagValue, setTagValue] = useState<string>("");
  const [extensionValue, setExtensionValue] = useState<string>("");
  const [tagDuplicateError, setTagDuplicateError] = useState<boolean>(false);
  const [extensionDuplicateError, setExtensionDuplicateError] = useState<boolean>(false);
  const [selectedSizeType, setSelectedSizeType] = useState<SizeTypes | undefined>(() => {
    const foundSizeType = sizeTypes.find(item => item.id === searchObject.fileSizeType);
    return foundSizeType ? { ...foundSizeType, label: t(`search.${foundSizeType.label}` as unknown as TemplateStringsArray) } : undefined;
  });

  const changeField = <K extends keyof SearchObjectModel>(value: {[key: string]: SearchObjectModel[K] | null}) => {
    setSearchObject(searchObject.update(value));
  };

  const handleSelectSizeType = (value: SizeTypes | null) => {
    if (value) {
      setSelectedSizeType(value);
      changeField({ fileSizeType: value?.id });
    };
  };

  const handleAddTag = () => {
    if (tagValue && !tagDuplicateError) {
      const tagNames = [tagValue];
      if (searchObject.tagNames) {
        tagNames.unshift(...searchObject.tagNames);
      }
      setSearchObject(searchObject.update({ tagNames: tagNames }));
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
    setSearchObject(new SearchObjectModel());
  };

  const handleInputKeyDown = (
    e:  React.KeyboardEvent<Element>,
    addValue: () => void
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addValue();
    }
  };

  const handleOnSearch = () => {
    if (tagValue && !tagDuplicateError) {
      searchObject.tagNames.push(tagValue);
    }
    if (extensionValue && !extensionDuplicateError) {
      searchObject.extensionFiles.push(extensionValue);
    }
    onSearch(searchObject);
  }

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
    return extension ?? []
  }, [searchObject.extensionFiles]);

  return (
    <form className="filter-panel"
      onSubmit={handleOnSearch}
      onReset={resetForm}
    >
      <div className="filter-panel__body">
        <div className="filter-panel__container">
          <div className="filter-panel__action">
              <span className="filter-panel__action__title">{t("headers.uploadDate")}</span>
              <div className="filter-panel__date-fields">
                <DatePicker
                  leftSide={t("search.from")}
                  rightSide={IconCalendar}
                  iconSize="m"
                  type="date"
                  value={searchObject.createdDateStart}
                  onChange={(date) => changeField({ createdDateStart:  date })}
                  maxDate={new Date()}
                  withClearButton
                />
                <DatePicker
                  leftSide={t("search.before")}
                  rightSide={IconCalendar}
                  iconSize="m"
                  type="date"
                  value={searchObject.createdDateEnd}
                  onChange={(date) => changeField({ createdDateEnd:  date })}
                  maxDate={new Date()}
                  withClearButton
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
                onChange={(value) => {
                  changeField({ fileSizeStart:  Number(value ?? undefined) })}
                }
                type="number"
                incrementButtons={false}
                withClearButton
              />
              <TextField 
                leftSide={t("search.before")}
                placeholder="1000"
                min={0}
                value={searchObject.fileSizeEnd?.toString() ?? ""}
                onChange={(value) => {
                  changeField({ fileSizeEnd: Number(value ?? undefined) })}
                }
                type="number"
                incrementButtons={false}
                withClearButton
              />
              <Select
                items={sizeTypes.map(value => ({...value, label: t(`search.${value.label}` as unknown as TemplateStringsArray) as string }))}
                value={selectedSizeType}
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
              <IconTag/>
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
          <div  className="filter-panel__chips">
            <div className="filter-panel__chips__group">
              {extensionItemsView.map((item, key) => {
                return (
                  <>
                    {!key && <IconFile />}
                    <ChipsItem 
                      key={`extension${item.extensionValue}`}
                      label={item.extensionValue}
                      iconRight={IconClose}
                      onRightIconClick={() => handleDeleteExtension(item)}
                      size="s"
                    />
                  </>
                )
              })}
            </div>
            <div className="filter-panel__chips__group">
              {tagsItemsView.map((item, key) => {
                return (
                  <>
                    {!key && <IconTag />}
                    <ChipsItem 
                      key={`tag${item.tagValue}`}
                      label={item.tagValue}
                      iconRight={IconClose}
                      onRightIconClick={() => handleDeleteTags(item)}
                      size="s"
                    />
                  </>
                )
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
  )
}
