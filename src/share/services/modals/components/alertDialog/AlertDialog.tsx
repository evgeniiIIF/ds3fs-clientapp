import { FC } from "react";
import { IAlertDialogProps } from "@share/services";
import { createClassName } from "@share/helpers/styles.helper";
import { Button } from "@consta/uikit/Button";
import { IconInfo } from "@consta/icons/IconInfo";
import { ModalWindow } from "../modalWindow/ModalWindow";
import "./AlertDialog.scss";


const cssRootName = "alert-dialog";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const AlertDialog: FC<IAlertDialogProps> = ({
  title,
  subTitle,
  icon: Icon = IconInfo,
  iconColor,
  cancelText = "Закрыть",
  cancelColor = "gray",
  resolve
}) => {
  return (
    <ModalWindow onClose={resolve}>
      <div className={cn()}>
        <div className={cn("title")}>
          <Icon className={`${cn("icon")} ${iconColor}`} size="s" />
          {title}
        </div>
        <div className={cn("subtitle")}>{subTitle}</div>
        <div className={cn("action")}>
          <Button
            className={`${cn("action-button")} ${cancelColor}`}
            form="round"
            size="s"
            width="default"
            label={cancelText}
            onClick={() => resolve()} />
        </div>
      </div>
    </ModalWindow>
  );
};