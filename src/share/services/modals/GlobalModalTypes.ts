import { IconComponent } from "@consta/icons/Icon";
import { PrincipalType, IGroupItem, IUserItem } from "@share/models/member.model";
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

export interface IInputDialogProps extends IPortalPropsBase {
  title: string;
  subTitle: string;
  confirmText?: string;
  confirmColor?: string;
  confirmIcon?: IconComponent
  cancelText?: string;
  cancelColor?: string;
  onConfirm: (value: string) => void;
  placeholder?: string;
  onChange?: (value: string) => void;
  defaultValue?: string;
};

export interface IAlertDialogProps extends IPortalPropsBase {
  title: string;
  subTitle: string;
  icon?: IconComponent;
  iconColor?: string;
  cancelText?: string;
  cancelColor?: string;
};

export interface IAddParticipantsDialogProps<T extends IUserItem | IGroupItem> extends IPortalPropsBase {
  principalType: PrincipalType;
  onApply: (selectedMembers: T[]) => Promise<void>;
}
