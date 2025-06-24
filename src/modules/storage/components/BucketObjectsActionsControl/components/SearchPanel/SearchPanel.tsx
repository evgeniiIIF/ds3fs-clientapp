import { IconClose } from "@consta/icons/IconClose";
import { IconFilter } from "@consta/icons/IconFilter";
import { IconSearchStroked } from "@consta/icons/IconSearchStroked";
import { Button } from "@consta/uikit/Button";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { SearchObjectModel, searchService } from "@storage/services/search.service";
import { exploreStateService, NavigationState } from "@storage/states/exploreState.service";
import { useObservable } from "@share/hooks";
import "./SearchPanel.scss";
import { UIPopover } from "@UIKit";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { searchBucketObjects, toggleSearchPanel, updateSearchParams } from "@storage/slices/bucketObjects/bucketObjects-action";
import { storageService } from "@storage/services";
import { ISearchParams } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { debounce } from "@storage/helper/debounce";

type Props = {
  onSearch: (searchObject: SearchObjectModel) => void;
};

export const SearchPanel: React.FC<Props> = ({
  onSearch,
}) => {
  const dispatch = useAppDispatch();
  const { search, bucketId } = useAppSelector(state => state.bucketObjects);
  const { t } = useTranslation();
  const currentState = useObservable<NavigationState>(exploreStateService.currentState);
  const searchObjectModel = useObservable<SearchObjectModel>(searchService.searchObject);
  const [searchObject, setSearchObject] = useState<ISearchParams>(search.params);
  const [isOpenFilterPanel, setIsOpenFilterPanel] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);

  const onClear = () => {
    handleSearchValue("");
  };

  const handleSearchValue = (value: string) => {
    // dispatch(updateSearchParams({ searchString: value }));

  };

  const handleOnSearch = () => {
    if (bucketId === null) return;
    dispatch(searchBucketObjects({
      bucketName: bucketId,
      search: searchObject,
      storageService,
    }));
    // onSearch(searchObject);
    // setIsOpenFilterPanel(false);
  };

  const debouncedChange = debounce(() => {
    dispatch(updateSearchParams(searchObject));
  });

  useEffect(() => {
    if (searchService.needCleanSearchObject(currentState.stateType)) {
      searchService.clearSearchObject();
    }
  }, [currentState]);

  return (
    <div className="search-panel">
      {search.isOpen && (
        <>
          <div className="search-panel__input" ref={anchorRef}>
            <input
              placeholder={t("iconButtons.search")}
              type="text"
              value={searchObject.searchString}
              onChange={(e) => {
                setSearchObject({ ...searchObject, searchString: e.target.value });
                debouncedChange();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (/* searchObject.hasFilter() || */ searchObject.searchString)) {
                  handleOnSearch();
                }
              }}
            />
            {searchObject.searchString && (
              <Button
                onlyIcon
                label={t("texts.clearField")}
                view="clear"
                iconRight={IconClose}
                size="xs"
                form="round"
                onClick={onClear}
              />
            )}
            <Button
              className={`search-panel__filter-btn ${searchObjectModel.hasFilter() ? "indicator" : ""} ${isOpenFilterPanel ? "filter-open" : ""}`}
              iconRight={IconFilter}
              onClick={() => setIsOpenFilterPanel(!isOpenFilterPanel)}
              size="s"
              onlyIcon
              view="clear"
              form="round"
            />
          </div>
          {isOpenFilterPanel && (
            <UIPopover
              direction="downCenter"
              offset="3xs"
              arrowOffset={0}
              onClickOutside={() => setIsOpenFilterPanel(false)}
              isInteractive={true}
              anchorRef={anchorRef}
              equalAnchorWidth={true}
              className="search-panel__filter-popover"
              style={{ width: anchorRef.current?.clientWidth }}
            >
              <button className="ui-modal__close" onClick={() => setIsOpenFilterPanel(false)}>
                <IconClose view="primary" size="s" />
              </button>
              {/* <FilterPanel
                setSearchObject={setSearchObject}
                searchObject={searchObject}
                onSearch={() => handleOnSearch(searchObject)}
              /> */}
            </UIPopover>
          )}
        </>
      )}
      <Button
        onlyIcon
        className={`search-panel__search-btn ${(searchObjectModel.hasFilter() && !search.isOpen) ? "indicator" : ""}`}
        label={t("iconButtons.settings")}
        view="ghost"
        iconRight={search.isOpen ? IconClose : IconSearchStroked}
        size="s"
        form="round"
        onClick={() => { dispatch(toggleSearchPanel(!search.isOpen)); }}
      />
    </div>
  );
};
