import { IconClose } from "@consta/icons/IconClose";
import { IconFilter } from "@consta/icons/IconFilter";
import { IconSearchStroked } from "@consta/icons/IconSearchStroked";
import { Button } from "@consta/uikit/Button";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import "./SearchPanel.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { cancelSearch, searchBucketObjects, toggleFilterPanel, toggleSearchPanel, updateSearchParams } from "@storage/slices/bucketObjects/bucketObjects-action";
import { storageService } from "@storage/services";
import { getHasFilter } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { ISearchParams } from "@storage/slices/bucketObjects/bucketObjects-types";
import { Popover } from "@consta/uikit/Popover";
import { runControlAction } from "@storage/states/exploreState.service";
import { ControlAction } from "@storage/states/model";
import { FilterPanel } from "../FilterPanel/FilterPanel";

export const SearchPanel: React.FC = () => {
  const dispatch = useAppDispatch();
  const { search, bucketId } = useAppSelector(state => state.bucketObjects);
  const hasFilter: boolean = useAppSelector((state) => getHasFilter(state));
  const { t } = useTranslation();
  const [searchString, setSearchString] = useState<string>(search.params.searchString ?? "");
  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onClear = () => {
    setSearchString("");

    if (hasFilter) {
      dispatch(updateSearchParams({ ...search.params, searchString: "" }));

      if (bucketId !== null) {
        dispatch(searchBucketObjects({
          bucketName: bucketId,
          search: { ...search.params, searchString: "" },
          storageService,
        }));
      }
    }

    inputRef.current?.focus();
  };

  const handleOnSearch = (params: ISearchParams) => {
    runControlAction(ControlAction.RunSearch);
    if (bucketId === null) return;
    dispatch(searchBucketObjects({
      bucketName: bucketId,
      search: { ...params, searchString },
      storageService,
    }));
  };

  useEffect(() => {
    setSearchString(search.params.searchString ?? "");
  }, [search.params.searchString]);

  return (
    <div className="search-panel">
      {search.isOpen && (
        <>
          <div className="search-panel__input" ref={anchorRef}>
            <input
              placeholder={t("iconButtons.search")}
              type="text"
              value={searchString}
              ref={inputRef}
              onInput={(e) => {
                setSearchString((e.target as HTMLInputElement).value);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (hasFilter || searchString)) {
                  handleOnSearch(search.params);
                }
              }}
            />
            {searchString && (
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
              className={`search-panel__filter-btn ${hasFilter ? "indicator" : ""} ${search.isOpenFilter ? "filter-open" : ""}`}
              iconRight={IconFilter}
              onClick={() => dispatch(toggleFilterPanel(!search.isOpenFilter))}
              size="s"
              onlyIcon
              view="clear"
              form="round"
            />
          </div>
          {search.isOpenFilter && (
            <Popover
              direction="downCenter"
              offset="3xs"
              arrowOffset={0}
              onClickOutside={() => dispatch(toggleFilterPanel(false))}
              isInteractive={true}
              anchorRef={anchorRef}
              equalAnchorWidth={true}
              className="search-panel__filter-popover"
            >
              <FilterPanel onSearch={handleOnSearch} />
            </Popover>
          )}
        </>
      )}
      <Button
        onlyIcon
        className={`search-panel__search-btn ${(hasFilter && !search.isOpen) ? "indicator" : ""}`}
        label={t("iconButtons.settings")}
        view="ghost"
        iconRight={search.isOpen ? IconClose : IconSearchStroked}
        size="s"
        form="round"
        onClick={() => {
          dispatch(toggleSearchPanel(!search.isOpen));
          if (search.isOpen) {
            runControlAction(ControlAction.CloseSearch);
            dispatch(cancelSearch());
          }
        }}
      />
    </div>
  );
};
