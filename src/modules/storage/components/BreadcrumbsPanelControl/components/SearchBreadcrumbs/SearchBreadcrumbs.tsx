import { Text } from "@consta/uikit/Text";
import { FC, useCallback } from "react";
import { IconArrowRight } from "@consta/icons/IconArrowRight";
import { IconHome } from "@consta/icons/IconHome";
import { Trans } from "react-i18next";
import "./SearchBreadcrumbs.scss";
import { useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { getHasFilter } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { cancelSearch, toggleSearchPanel } from "@storage/slices/bucketObjects/bucketObjects-action";
import { t } from "i18next";
import { runControlAction } from "@storage/states/exploreState.service";
import { ControlAction } from "@storage/states/model";
import { Loader } from "@consta/uikit/Loader";

export const SearchBreadcrumbs: FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { params } = useAppSelector(state => state.bucketObjects.search);
  const { allObjectCount, isLoading } = useAppSelector(state => state.bucketObjects.search.results);
  const hasFilter = useAppSelector(getHasFilter);
  const { searchString } = params;

  const getTextBreadcrumbs = useCallback(() => {
    if (searchString && hasFilter) {
      return "search.searchResultWithFilters";
    } else if (hasFilter) {
      return "search.filterSearchResult";
    } else {
      return "search.breadcrumbs";
    }
  }, [hasFilter, searchString]);

  const returnClickHandler = () => {
    runControlAction(ControlAction.CloseSearch);
    dispatch(toggleSearchPanel(false));
    dispatch(cancelSearch());
    navigate("?");
  };

  const getBreadcrumbs = useCallback(() => {
    if (isLoading) return <Loader size="xs" type="circle" />;

    if (hasFilter || searchString) {
      return (
        <>
          <Text size="s" view="primary"><Trans i18nKey={getTextBreadcrumbs()} values={{ searchString }} /></Text>
          <Text size="m" weight={"bold"} view="success">{allObjectCount ?? "0"}</Text>
          <Text size="s" view="primary">{t("search.found")}</Text>
        </>
      );
    } else {
      return <Text size="s" view="primary">{t("search.defaultBreadcrumbs")}</Text>;
    }
  }, [allObjectCount, getTextBreadcrumbs, hasFilter, isLoading, searchString]);

  return (
    <>
      <div className="search-breadcrumbs__return" onClick={returnClickHandler}>
        <IconHome view="primary" size="s" />
      </div>
      <div className="search-breadcrumbs__search-result">
        <div className="search-breadcrumbs__separator">
          <IconArrowRight view="primary" size="xs" />
        </div>
        {getBreadcrumbs()}
      </div>
    </>
  );
};
