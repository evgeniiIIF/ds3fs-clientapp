import { IconClear } from "@consta/icons/IconClear";
import { IconClose } from "@consta/icons/IconClose";
import { IconSearchStroked } from "@consta/icons/IconSearchStroked";
import { Button } from "@consta/uikit/Button";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import "./SearchPanel.scss";

type Props = {
  toggleSearch: () => void;
  showSearch: boolean;
  onSearch: (searchString: string) => void;
  searchText: string;
};

export const SearchPanel: React.FC<Props> = ({
  toggleSearch,
  showSearch,
  onSearch,
  searchText
}) => {
  const { t } = useTranslation();

  const [value, setSearchValue] = useState<string>(searchText);

  useEffect(() => {
    setSearchValue(searchText);
  }, [searchText]);

  const onClear = () => {
    setSearchValue("");
  }

  return (
    <div className="search-panel">
      {showSearch && (
        <div className="search-panel__input">
          <input
            placeholder={t("iconButtons.search")}
            type="text"
            value={value}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && value.trim()) {
                onSearch(value);
              }
            }}
          />
          {value && (
            <Button
              onlyIcon
              label={t("texts.clearField")}
              view="clear"
              iconRight={IconClear}
              size="xs"
              form="round"
              onClick={() => onClear()}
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
        onClick={toggleSearch}
      />
    </div>
  );
};
