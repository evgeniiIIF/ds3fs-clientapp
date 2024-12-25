import { IconClear } from "@consta/icons/IconClear";
import { IconClose } from "@consta/icons/IconClose";
import { IconSearchStroked } from "@consta/icons/IconSearchStroked";
import { Button } from "@consta/uikit/Button";
import React from "react";
import { useTranslation } from "react-i18next";

import "./SearchPanel.scss";

type Props = {
  searchToggle: () => void;
  showSearch: boolean;
  onSearch: (searchString: string) => void;
  searchText: string;
  setSearchText: (text: string) => void;
};

export const SearchPanel: React.FC<Props> = ({
  searchToggle,
  showSearch,
  onSearch,
  searchText,
  setSearchText,
}) => {
  const { t } = useTranslation();

  return (
    <div className="search-panel">
      {showSearch && (
        <div className="search-panel__input">
          <input
            placeholder={t("iconButtons.search")}
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && searchText.trim()) {
                onSearch(searchText);
              }
            }}
          />
          {searchText && (
            <Button
              onlyIcon
              label={t("texts.clearField")}
              view="clear"
              iconRight={IconClear}
              size="xs"
              form="round"
              onClick={() => setSearchText("")}
            />
          )}
        </div>
      )}
      <Button
        onlyIcon
        label={t("iconButtons.settings")}
        view="ghost"
        iconRight={showSearch ? IconClose : IconSearchStroked}
        size="s"
        form="round"
        onClick={searchToggle}
      />
    </div>
  );
};
