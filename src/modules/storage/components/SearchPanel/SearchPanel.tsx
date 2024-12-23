import { IconClear } from "@consta/icons/IconClear";
import { IconClose } from "@consta/icons/IconClose";
import { IconSearchStroked } from "@consta/icons/IconSearchStroked";
import { Button } from "@consta/uikit/Button";
import React, { useState } from "react";
import "./SearchPanel.scss";

type Props = {
  searchToggle: () => void;
  showSearch: boolean;
};
export const SearchPanel: React.FC<Props> = (Props) => {
  const searchToggle = Props.searchToggle;
  const showSearch = Props.showSearch;
  const [text, onChangeText] = useState("");

  return (
    <div className="search-panel">
      {showSearch && (
        <div className="search-panel__input">
          <input
            placeholder="Поиск"
            type="text"
            value={text}
            onChange={(e) => onChangeText(e.target.value)}
          />
          {text && (
            <Button
              onlyIcon
              label="Очистить поле"
              view="clear"
              iconRight={IconClear}
              size="xs"
              form="round"
              onClick={() => onChangeText("")}
            />
          )}
        </div>
      )}
      <Button
        onlyIcon
        label="Настройки"
        view="ghost"
        iconRight={showSearch ? IconClose : IconSearchStroked}
        size="s"
        form="round"
        onClick={() => searchToggle()}
      />
    </div>
  );
};
