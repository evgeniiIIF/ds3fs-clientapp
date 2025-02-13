import { ChipsItem } from "@consta/uikit/Chips";
import { useObservable } from "@share/hooks";
import { useTranslation } from "react-i18next";
import { fileSizeTypeNames, SearchObjectModel, searchService } from "@storage/services/search.service";
import { StateType } from "@storage/states/model";
import { exploreStateService, NavigationState } from "@storage/states/exploreState.service";
import { FC } from "react";
import  "./CurrentFilters.scss";
import { ReactComponent as  IconFile } from "../../../../../../assets/images/file.svg";
import { ReactComponent as  IconBoxsize } from "../../../../../../assets/images/boxsize.svg";
import { ReactComponent as  IconTag } from "../../../../../../assets/images/tag.svg";
import { ReactComponent as  IconClose } from "../../../../../../assets/images/close.svg";
import { ReactComponent as  IconCalendar } from "../../../../../../assets/images/calendar.svg";

export interface ICurrentFiltersProps {
  onSearch: (searchObject: SearchObjectModel) => void;
}

export const CurrentFilters: FC<ICurrentFiltersProps> = ({ onSearch }) => {
  const { t } = useTranslation();
  const currentState = useObservable<NavigationState>(
    exploreStateService.currentState
  );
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
    <>
      {(searchObject.hasFilter() && 
        currentState.hasStateType(StateType.Search)) && (
          <div className="current-filters">
            <div className="current-filters__container">
              {(createdDateStart || createdDateEnd) && (
                <div className="current-filters__group">
                  <IconCalendar />
                  {createdDateStart && (
                    <ChipsItem 
                      key={"createdDateStart"}
                      className="current-filters__date"
                      label={`${t("search.fromValue")} ${createdDateStart?.toLocaleDateString()}`}
                      iconRight={IconClose}
                      onRightIconClick={handleDeleteDateStart}
                      size="xs"
                    />
                  )}
                  {createdDateEnd && (
                    <ChipsItem 
                      key={"createdDateEnd"}
                      className="current-filters__date"
                      label={`${t("search.beforeValue")} ${createdDateEnd?.toLocaleDateString()}`}
                      iconRight={IconClose}
                      onRightIconClick={handleDeleteDateEnd}
                      size="xs"
                    />
                  )}
                </div>
              )}
              {(fileSizeStart || fileSizeEnd) && (
                <div className="current-filters__group">
                  <IconBoxsize />
                  {!!fileSizeStart && (
                    <ChipsItem 
                      key={"fileSizeStart"}
                      className="current-filters__file-size"
                      label={`${t("search.fromValue")} ${fileSizeStart} ${fileSizeTypeNames[fileSizeType]}`}
                      iconRight={IconClose}
                      onRightIconClick={handleDeleteFileSizeStart}
                      size="xs"
                      
                    />
                  )}
                  {!!fileSizeEnd && (
                    <ChipsItem 
                    key={"fileSizeEnd"}
                    className="current-filters__file-size"
                    label={`${t("search.beforeValue")} ${fileSizeEnd} ${fileSizeTypeNames[fileSizeType]}`}
                    iconRight={IconClose}
                    onRightIconClick={handleDeleteFileSizeEnd}
                    size="xs"
                  />
                  )}
                </div>
              )}
              {!!extensionFiles.length && (
                <div className="current-filters__group">
                  <IconFile />
                  {extensionFiles.map(item => {
                    return (
                      <ChipsItem 
                        key={`extension${item}`}
                        className="current-filters__extension"
                        label={item}
                        iconRight={IconClose}
                        onRightIconClick={() => handleDeleteExtensionChip(item)}
                        size="xs"
                      />
                    )
                  })}
                </div>
              )}
              {!!tagNames.length && (
                <div className="current-filters__group">
                  <IconTag />
                  {tagNames.map(item => {
                    return (
                      <ChipsItem 
                        key={`tagNames${item}`}
                        className="current-filters__tags"
                        label={item}
                        iconRight={IconClose}
                        onRightIconClick={() => handleDeleteTagsChip(item)}
                        size="xs"
                      />
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )
      }
    </>
  )
}
