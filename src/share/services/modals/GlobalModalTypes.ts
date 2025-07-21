import { IconComponent } from "@consta/icons/Icon";
import { IPortalPropsBase } from "../portals/Types";

export type SessionExpiredDialogResult = "login" | "logout";

export type ISessionExpiredDialogProps = IPortalPropsBase<SessionExpiredDialogResult | undefined>;

export interface IUserInfoProps extends IPortalPropsBase {
  userId: string;
};

export interface IConfirmDialogProps extends IPortalPropsBase {
  title: string;
  subTitle: string;
  confirmText?: string;
  confirmColor?: string;
  confirmIcon?: IconComponent
  cancelText?: string;
  cancelColor?: string;
  onConfirm: () => void;
};

export interface IAlertDialogProps extends IPortalPropsBase {
  title: string;
  subTitle: string;
  icon?: IconComponent;
  iconColor?: string;
  cancelText?: string;
  cancelColor?: string;
};
