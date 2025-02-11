import { IconClose } from "@consta/icons/IconClose";
import { ChipsItem } from "@consta/uikit/Chips";
import { useObservable } from "@share/hooks";
import { useTranslation } from "react-i18next";
import { fileSizeTypeNames, SearchObjectModel, searchService } from "@storage/services/search.service";
import { FC } from "react";
import  "./FilterChips.scss";
import calendarIcon from "../../../../../../assets/images/calendar.png";
import boxsizeIcon from "../../../../../../assets/images/boxsize.png";
import fileIcon from "../../../../../../assets/images/file.png";
import tagIcon from "../../../../../../assets/images/tag.png";


export interface IFilterChipsProps {
  onSearch: (searchObject: SearchObjectModel) => void;
}

export const FilterChips: FC<IFilterChipsProps> = ({ onSearch }) => {
  const { t } = useTranslation();

  const searchObject = useObservable<SearchObjectModel>(searchService.searchObject);
   const {
    extensionFiles,
    tagNames,
    fileSizeStart,
    fileSizeEnd,
    fileSizeType,
    createdDateStart,
    createdDateEnd
  } = searchObject;

  const handleDeleteDateStart = () => {
    onSearch(searchObject.update({ createdDateStart: undefined }));
  };

  const handleDeleteDateEnd = () => {
    onSearch(searchObject.update({ createdDateEnd: undefined }));
  };

  const handleDeleteFileSizeStart = () => {
    onSearch(searchObject.update({ fileSizeStart: undefined }));
  };

  const handleDeleteFileSizeEnd = () => {
    onSearch(searchObject.update({ fileSizeEnd: undefined }));
  };

  const handleDeleteExtensionChip = (value: string) => {
    const result = extensionFiles.filter(item => item !== value);
    onSearch(searchObject.update({ extensionFiles: result }));
  };

  const handleDeleteTagsChip = (value: string) => {
    const result = tagNames.filter(item => item !== value);
    onSearch(searchObject.update({ tagNames: result }));
  };

  return (
    <div className="filter-chips">
      <span className="filter-chips__title">{t("search.filters")}</span>
      <div className="filter-chips__container">
        {(createdDateStart || createdDateEnd) && (
          <div className="filter-chips__group">
            <img className="filter-chips__icon" src={calendarIcon} alt="calendar"/>
            {createdDateStart && (
              <ChipsItem 
                key={"createdDateStart"}
                className="filter-chips__date"
                label={`${t("search.fromValue")} ${createdDateStart?.toLocaleDateString()}`}
                iconRight={IconClose}
                onRightIconClick={handleDeleteDateStart}
                size="s"
              />
            )}
            {createdDateEnd && (
              <ChipsItem 
                key={"createdDateEnd"}
                className="filter-chips__date"
                label={`${t("search.beforeValue")} ${createdDateEnd?.toLocaleDateString()}`}
                iconRight={IconClose}
                onRightIconClick={handleDeleteDateEnd}
                size="s"
              />
            )}

          </div>
        )}
        {(fileSizeStart || fileSizeEnd) && (
          <div className="filter-chips__group">
            <img className="filter-chips__icon" src={boxsizeIcon} alt="calendar"/>
            {fileSizeStart && (
              <ChipsItem 
                key={"fileSizeStart"}
                className="filter-chips__file-size"
                label={`${t("search.fromValue")} ${fileSizeStart} ${fileSizeTypeNames[fileSizeType]}`}
                iconRight={IconClose}
                onRightIconClick={handleDeleteFileSizeStart}
                size="s"
                
              />
            )}
            {fileSizeEnd && (
              <ChipsItem 
              key={"fileSizeEnd"}
              className="filter-chips__file-size"
              label={`${t("search.beforeValue")} ${fileSizeEnd} ${fileSizeTypeNames[fileSizeType]}`}
              iconRight={IconClose}
              onRightIconClick={handleDeleteFileSizeEnd}
              size="s"
            />
            )}
          </div>
        )}
        {!!extensionFiles.length && (
          <div className="filter-chips__group">
            <img className="filter-chips__icon" src={fileIcon} alt="calendar"/>
            {extensionFiles.map(item => {
              return (
                <ChipsItem 
                  key={`extension${item}`}
                  className="filter-chips__extension"
                  label={item}
                  iconRight={IconClose}
                  onRightIconClick={() => handleDeleteExtensionChip(item)}
                  size="s"
                />
              )
            })}
          </div>
        )}
        {!!tagNames.length && (
          <div className="filter-chips__group">
            <img className="filter-chips__icon" src={tagIcon} alt="calendar" />
            {tagNames.map(item => {
              return (
                <ChipsItem 
                  key={`tagNames${item}`}
                  className="filter-chips__tags"
                  label={item}
                  iconRight={IconClose}
                  onRightIconClick={() => handleDeleteTagsChip(item)}
                  size="s"
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
