import { IconClose } from "@consta/icons/IconClose";
import { IconCalendar } from "@consta/icons/IconCalendar";
import { IconSearchStroked } from "@consta/icons/IconSearchStroked";
import { IconRevert } from "@consta/icons/IconRevert";
import { DatePicker } from "@consta/uikit/DatePicker"
import { Select } from "@consta/uikit/Select"
import { UIButton, UIInput, UIText } from "@UIKit"
import {  Dispatch, FC, SetStateAction, useMemo, useState } from "react"
import "./FilterPanel.scss"
import { useTranslation } from "react-i18next"
import { ChipsItem } from "@consta/uikit/Chips"
import { TextField } from "@consta/uikit/TextField";
import { primaryTextProps } from "@share/textProps";
import { SearchObjectModel, FileSizeType, fileSizeTypeNames } from "@storage/services/search.service";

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
  onSearch: () => void;
}

const sizeTypes: SizeTypes[] = [
  {
    label: fileSizeTypeNames[FileSizeType.Bytes],
    id: FileSizeType.Bytes,
  },
  {
    label: fileSizeTypeNames[FileSizeType.KiB],
    id: FileSizeType.KiB,
  },
  {
    label: fileSizeTypeNames[FileSizeType.MiB],
    id: FileSizeType.MiB,
  },
  {
    label: fileSizeTypeNames[FileSizeType.GiB],
    id: FileSizeType.GiB,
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
  const [selectedSizeType, setSelectedSizeType] = useState<SizeTypes | undefined>(
    sizeTypes.find(item => item.id === searchObject.fileSizeType)
  );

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

  const handleChangeData = (value: [Date?, Date?] | null) => {
    if (value) {
      changeField({ createdDateStart: value[0], createdDateEnd: value[1] });
    }
  };

  const resetForm = () => {
    setSearchObject(new SearchObjectModel({}));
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
      onSubmit={onSearch}
      onReset={resetForm}
    >
      <div className="filter-panel__body">
        <div className="filter-panel__action">
            <span className="filter-panel__action__title">{t("headers.uploadDate")}</span>
            <DatePicker
              leftSide={[t("search.from"), t("search.before")]}
              rightSide={[IconCalendar, IconCalendar]}
              labelIcon={IconClose}
              iconSize="m"
              type="date-range"
              value={[searchObject.createdDateStart, searchObject.createdDateEnd]}
              onChange={(date) => handleChangeData(date)}
              maxDate={new Date()}
            />
        </div>
        <div className="filter-panel__action">
          <span className="filter-panel__action__title">{t("headers.fileSize")}</span>
          <div className="filter-panel__file-size-fields">
            <TextField 
              leftSide={t("search.from")}
              placeholder="0"
              value={searchObject.fileSizeStart?.toString() ?? ""}
              onChange={(value) => changeField({ fileSizeStart: Number(value) })}
              type="number"
            />
            <TextField 
              leftSide={t("search.before")}
              placeholder="1000"
              value={searchObject.fileSizeEnd?.toString() ?? ""}
              onChange={(value) => changeField({ fileSizeEnd: Number(value) })}
              type="number"
            />
            <Select
              items={sizeTypes}
              value={selectedSizeType}
              onChange={(value) => handleSelectSizeType(value)}
            />
          </div>
        </div>
        <div className="filter-panel__action">
          <span className="filter-panel__action__title">{t("headers.fileType")}</span>
          <div className="filter-panel__input">
            <UIInput 
              placeholder={t("texts.pressEnter")}
              value={extensionValue}
              onChange={(value) => handleChangeExtension(value ?? "")}
              onKeyDown={(e) => handleInputKeyDown(e, handleAddExtension)}
            />
            {extensionDuplicateError && (
              <UIText {...primaryTextProps} view="warning">
                {t("search.extensionDuplicate")}
              </UIText>
            )}
          </div>
        </div>
        <div className="filter-panel__chips">
          {extensionItemsView.map((item, key) => {
            return (
              <ChipsItem 
                className="extension-chip"
                key={key}
                label={item.extensionValue}
                iconRight={IconClose}
                onRightIconClick={() => handleDeleteExtension(item)}
                size="s"
              />
            )
          })}
        </div>
        <div className="filter-panel__action">
          <span className="filter-panel__action__title">{t("headers.searchTags")}</span>
          <div className="filter-panel__input">
            <UIInput 
              value={tagValue}
              placeholder={t("texts.pressEnter")}
              onChange={(value) => handleChangeTag(value ?? "")}
              onKeyDown={(e) => handleInputKeyDown(e, handleAddTag)}
            />
            {tagDuplicateError && (
              <UIText {...primaryTextProps} view="warning">
                {t("search.tagDuplicate")}
              </UIText>
            )}
          </div>
        </div>
        <div className="filter-panel__chips">
          {tagsItemsView.map((item, key) => {
            return (
              <ChipsItem 
                key={key}
                label={item.tagValue}
                iconRight={IconClose}
                onRightIconClick={() => handleDeleteTags(item)}
                size="s"
              />
            )
          })}
        </div>
      </div>
      <div className="filter-panel__footer">
        <UIButton
          iconLeft={IconRevert}
          iconSize="xs"
          label={t("buttons.clear")}
          type="reset"
          customVariant="gray"
        />
        <UIButton
          iconLeft={IconSearchStroked}
          iconSize="s"
          label={t("buttons.search")}
          type="submit"
          customVariant="green"
        />
      </div>
    </form> 
  )
}