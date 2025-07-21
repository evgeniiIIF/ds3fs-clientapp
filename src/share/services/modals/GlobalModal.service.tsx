import { DomPortalService } from "../portals/DomPortalService";
import { ISessionExpiredDialogProps, IUserInfoProps, SessionExpiredDialogResult } from "./GlobalModalTypes";
import { GlobalLoader } from "./components/globalLoader/globalLoader";
import { SessionExpiredDialog } from "./components/sessionExpiredDialog/SessionExpiredDialog";
import { UserInfo } from "./components/userInfo/UserInfo";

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
}