import { FC, useState } from "react";
import { useTranslation } from "react-i18next";
import { IInputDialogProps } from "@share/services";
import { createClassName } from "@share/helpers/styles.helper";
import { TextFieldPropValue } from "@consta/uikit/TextField";
import { Button } from "@consta/uikit/Button";
import { UIInput } from "@UIKit";
import { ModalWindow } from "../modalWindow/ModalWindow";
import "./InputDialog.scss";


const cssRootName = "input-dialog";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const InputDialog: FC<IInputDialogProps> = ({
  title,
  subTitle,
  confirmText,
  confirmColor = "green",
  confirmIcon,
  cancelText = "Отменить",
  cancelColor = "gray",
  onConfirm,
  placeholder = "",
  onChange = () => { },
  defaultValue = "",
  resolve
}) => {
  const { t } = useTranslation();
  const [value, setValue] = useState<string>(defaultValue);

  const changeHandler = (value: TextFieldPropValue) => {
    const val = value ?? "";
    setValue(val);
    onChange(val);
  };

  const confirmClickHandler = () => {
    onConfirm(value);
    resolve();
  };

  return (
    <ModalWindow onClose={resolve}>
      <div className={cn()}>
        <div className={cn("title")}>{title}</div>
        <div className={cn("subtitle")}>{subTitle}</div>
        <div className={cn("input")}>
          <UIInput placeholder={placeholder} value={value} onChange={changeHandler} />
        </div>
        <div className={cn("actions")}>
          <Button className={`${cn("actions-button")} ${cancelColor}`} form="round" size="s" label={cancelText} onClick={() => resolve()} />
          <Button className={`${cn("actions-button")} ${confirmColor}`} form="round" size="s" iconSize="s" label={confirmText ?? t("buttons.submit")} iconLeft={confirmIcon} onClick={confirmClickHandler} />
        </div>
      </div>
    </ModalWindow>
  );
};