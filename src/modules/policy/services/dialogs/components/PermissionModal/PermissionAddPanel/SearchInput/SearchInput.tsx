/* eslint-disable react/jsx-key */
import { IconSearchStroked } from "@consta/icons/IconSearchStroked";
import "./SearchInput.scss";

// import {
//   FieldControlLayout,
//   FieldInput,
//   getFieldIconSize,
// } from "@consta/uikit/FieldComponents";
import { UIButton, UIInput } from "@UIKit";
import { Dispatch, FC, SetStateAction } from "react";

interface ISearchProps {
  searchValue: string;
  setSearchValue: Dispatch<SetStateAction<string>>;
  onSearch: () => Promise<void>;
}

export const SearchInput: FC<ISearchProps> = ({ searchValue, setSearchValue, onSearch}) => {
  const size = "s";

  const onInputChange = (value: string) => {
    setSearchValue(value);
  };

  return (
    <div className="search-input">
      {/* <FieldControlLayout
        size={size}
        leftSide={<IconSearchStroked size={getFieldIconSize(size)} />}
        rightSide={[
          <UIButton customVariant="green" size={size} label="Найти" />,
        ]}
        placeholder={undefined}
        onPointerEnterCapture={undefined}
        onPointerLeaveCapture={undefined}
      >
        <FieldInput
          onPointerEnterCapture={undefined}
          onPointerLeaveCapture={undefined}
          crossOrigin={undefined}
          placeholder="Введите текст"
        />
      </FieldControlLayout> */}
      <div className="search-input__icon">
        <IconSearchStroked size={size} />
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
