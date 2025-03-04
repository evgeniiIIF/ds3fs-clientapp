import { IconClear } from "@consta/icons/IconClear";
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
import { FilterPanel } from "../FilterPanel/FilterPanel";

type Props = {
  toggleSearch: () => void;
  showSearch: boolean;
  onSearch: (searchObject: SearchObjectModel) => void;
};

export const SearchPanel: React.FC<Props> = ({
  toggleSearch,
  showSearch,
  onSearch,
}) => {
  const { t } = useTranslation();
  const currentState = useObservable<NavigationState>(exploreStateService.currentState);
  const searchObjectModel = useObservable<SearchObjectModel>(searchService.searchObject);
  const [searchObject, setSearchObject] = useState<SearchObjectModel>(searchObjectModel);
  const [isOpenFilterPanel, setIsOpenFilterPanel] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);

  const onClear = () => {
    handleSearchValue("");
  }

  const handleSearchValue = (value: string) => {
    setSearchObject(searchObject.update({ searchString: value }));
  };

  const handleOnSearch = (searchObject: SearchObjectModel) => {
    onSearch(searchObject);
    setIsOpenFilterPanel(false);
  };

  useEffect(() => {
    setSearchObject(searchObjectModel);
  }, [searchObjectModel]);

  useEffect(() => {
    if (searchService.needCleanSearchObject(currentState.stateType)) {
      searchService.clearSearchObject();
    }
  }, [currentState]);

  return (
    <div className="search-panel">
      {showSearch && (
        <>
          <div className="search-panel__input" ref={anchorRef}>
            <input
              placeholder={t("iconButtons.search")}
              type="text"
              value={searchObject.searchString}
              onChange={(e) => handleSearchValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (searchObject.hasFilter() || searchObject.searchString)) {
                  handleOnSearch(searchObject)
                }
              }}
            />
            {searchObject.searchString && (
              <Button
                onlyIcon
                label={t("texts.clearField")}
                view="clear"
                iconRight={IconClear}
                size="xs"
                form="round"
                onClick={onClear}
              />
            )}
            <Button 
              className={`search-panel__filter-btn ${searchObjectModel.hasFilter() ? "indicator" : ""}`}
              iconRight={IconFilter}
              onClick={() => setIsOpenFilterPanel(!isOpenFilterPanel)}
              size="s"
              onlyIcon
              view="ghost"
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
              <FilterPanel
                setSearchObject={setSearchObject}
                searchObject={searchObject}
                onSearch={() => handleOnSearch(searchObject)}
              />
            </UIPopover>
          )}
        </>
      )}
      <Button
        onlyIcon
        className={`search-panel__search-btn ${(searchObjectModel.hasFilter() && !showSearch) ? "indicator" : ""}`}
        label={t("iconButtons.settings")}
        view="ghost"
        iconRight={showSearch ? IconClose : IconSearchStroked}
        size="s"
        form="round"
        onClick={toggleSearch}
      />
    </div>
  );
};
