import { Text } from "@consta/uikit/Text";
import { FC } from "react";
import { IconArrowRight } from "@consta/icons/IconArrowRight";
import { IconHome } from "@consta/icons/IconHome";
import { useTranslation } from "react-i18next";
import "./SearchBreadcrumbs.scss";
import { useObservable } from "@share/hooks";
import { SearchObjectModel, searchService } from "@storage/services/search.service";

export interface ISearchBreadcrumbsProps {
  onReturnClick(): void;
}

export const SearchBreadcrumbs: FC<ISearchBreadcrumbsProps> = ({ onReturnClick }) => {
  const { t } = useTranslation();
  const searchObject = useObservable<SearchObjectModel>(searchService.searchObject);
  const { searchString } = searchObject;

  const getTextBreadcrumbs = () => {
    if (searchString && searchObject.hasFilter()) {
      return t("search.searchResultWithFilters", { searchString })
    } else if (searchObject.hasFilter()) {
      return t("search.filterSearchResult")
    } else {
      return t("search.breadcrumbs", { searchString })
    }
  }

  return (
    <>
      <div className="search-breadcrumbs__return" onClick={() => onReturnClick()}>
        <IconHome view="primary" size="xs" />
      </div>
      <div className="search-breadcrumbs__search-result">
        <div className="search-breadcrumbs__separator">
          <IconArrowRight view="primary" size="xs" />
        </div>
        <div className="search-breadcrumbs__search-text">
          <Text size="s" view="primary">{getTextBreadcrumbs()}</Text>
        </div>
      </div>
    </>
  );
};