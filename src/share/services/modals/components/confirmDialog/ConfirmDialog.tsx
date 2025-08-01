import { FC } from "react";
import { IConfirmDialogProps } from "@share/services";
import { createClassName } from "@share/helpers/styles.helper";
import { Button } from "@consta/uikit/Button";
import { ModalWindow } from "../modalWindow/ModalWindow";
import "./ConfirmDialog.scss";


const cssRootName = "confirm-dialog";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const ConfirmDialog: FC<IConfirmDialogProps> = ({
  title,
  subTitle,
  confirmText = "Подтвердить",
  confirmColor = "green",
  confirmIcon,
  cancelText = "Отменить",
  cancelColor = "gray",
  onConfirm,
  resolve
}) => {
  const handleConfirmClick = () => {
    onConfirm();
    resolve();
  };

  return (
    <ModalWindow onClose={resolve}>
      <div className={cn()}>
        <div className={cn("title")}>{title}</div>
        <div className={cn("subtitle")}>{subTitle}</div>
        <div className={cn("actions")}>
          <Button className={`${cn("actions-button")} ${cancelColor}`} form="round"  size="s" label={cancelText} onClick={() => resolve()} />
          <Button className={`${cn("actions-button")} ${confirmColor}`} form="round" size="s" iconSize="s" label={confirmText} iconLeft={confirmIcon} onClick={handleConfirmClick} />
        </div>
      </div>
    </ModalWindow>
  );
};