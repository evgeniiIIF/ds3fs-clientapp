/* eslint-disable react/jsx-key */
import { IconSearchStroked } from "@consta/icons/IconSearchStroked";
import "./SearchInput.scss";

// import {
//   FieldControlLayout,
//   FieldInput,
//   getFieldIconSize,
// } from "@consta/uikit/FieldComponents";
import { UIButton, UIInput } from "@UIKit";
import { useState } from "react";

export const SearchInput = () => {
  const [value, setValue] = useState<string>("");
  const size = "s";

  const onInputChange = (value: string) => {
    setValue(value);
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
          value={value}
          onChange={(value) => onInputChange(value ?? "")}
          form="round"
          size={size}
        />
      </div>
      <div className="search-input__button">
        <UIButton customVariant="green" size={size} label="Найти" />
      </div>
    </div>
  );
};
