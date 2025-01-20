import { Text } from "@consta/uikit/Text";
import { FC } from "react";
import { IconArrowRight } from "@consta/icons/IconArrowRight";
import { IconHome } from "@consta/icons/IconHome";
import { useTranslation } from "react-i18next";
import "./SearchBreadcrumbs.scss";

export interface ISearchBreadcrumbsProps {
  searchQuery: string;
  onReturnClick(): void;
}

export const SearchBreadcrumbs: FC<ISearchBreadcrumbsProps> = ({ searchQuery, onReturnClick }) => {
  const { t } = useTranslation();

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
          <Text size="s" view="primary">{t("search.breadcrumbs", { searchQuery })}</Text>
        </div>
      </div>
    </>
  );
};