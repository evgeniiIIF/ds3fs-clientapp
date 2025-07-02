import { IconSearchStroked } from "@consta/icons/IconSearchStroked";
import { UIButton, UIInput } from "@UIKit";
import { Dispatch, FC, SetStateAction } from "react";
import "./SearchInput.scss";

interface ISearchProps {
  searchValue: string;
  setSearchValue: Dispatch<SetStateAction<string>>;
  onSearch: () => Promise<void>;
}

const size = "s";

export const SearchInput: FC<ISearchProps> = ({ searchValue, setSearchValue, onSearch}) => {  
  const onInputChange = (value: string) => {
    setSearchValue(value);
  };

  return (
    <div className="search-input">
      <div className="search-input__icon">
        <IconSearchStroked size={size} view="primary" />
      </div>
      <div className="search-input__input">
        <UIInput
          placeholder="Введите текст"
          value={searchValue}
          onChange={(value) => onInputChange(value ?? "")}
          form="round"
          size={size}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onSearch();
            }
          }}
        />
      </div>
      <div className="search-input__button">
        <UIButton customVariant="green" size={size} label="Найти" onClick={onSearch} />
      </div>
    </div>
  );
};
