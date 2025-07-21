import { IconComponent } from "@consta/icons/Icon";
import { DomPortalService } from "../portals/DomPortalService";
import { IAlertDialogProps, IConfirmDialogProps, ISessionExpiredDialogProps, IUserInfoProps, SessionExpiredDialogResult } from "./GlobalModalTypes";
import { ConfirmDialog } from "./components/confirmDialog/ConfirmDialog";
import { GlobalLoader } from "./components/globalLoader/globalLoader";
import { SessionExpiredDialog } from "./components/sessionExpiredDialog/SessionExpiredDialog";
import { UserInfo } from "./components/userInfo/UserInfo";
import { AlertDialog } from "./components/alertDialog/AlertDialog";

export interface ConfirmDialogOptions {
  title: string;
  subTitle: string;
  onConfirm: () => void;
  confirmText?: string;
  confirmColor?: "red" | "green" | "gray";
  confirmIcon?: IconComponent;
  cancelText?: string;
  cancelColor?: "red" | "green" | "gray";
}

export interface AlertDialogOptions {
  title: string;
  subTitle: string;
  icon?: IconComponent;
  cancelText?: string;
  cancelColor?: "red" | "green" | "gray";
}

export  class GlobalModalService extends DomPortalService {
  private static globalLoaderId = "globalLoader";

  public static async showSessionExpiredDialog() {
    const dialogId = "SessionExpired";
    const data = await this.open<ISessionExpiredDialogProps, SessionExpiredDialogResult>(dialogId, SessionExpiredDialog);
    this.close(dialogId);

    return data;
  }

  public static async showUserInfoDialog(userId: string) {
    const dialogId = "UserInfo";
    const data = await this.open<IUserInfoProps>(dialogId, UserInfo, { userId });
    this.close(dialogId);

    return data;
  }

  public static showGlobalLoader() {
    this.open(this.globalLoaderId, GlobalLoader);
  }

  public static hideGlobalLoader() {
    this.close(this.globalLoaderId);
  }

  public static async showConfirmDialog(options: ConfirmDialogOptions) {
    const dialogId = "ConfirmDialog";
    await this.open<IConfirmDialogProps>(dialogId, ConfirmDialog, { 
      ...options,
    });
    this.close(dialogId);
  }

  public static async showAlertDialog(options: AlertDialogOptions) {
    const dialogId = "ConfirmDialog";
    await this.open<IAlertDialogProps>(dialogId, AlertDialog, { 
      ...options,
    });
    this.close(dialogId);
  }
}