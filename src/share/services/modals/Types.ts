import { IPortalPropsBase } from "../portals/Types";

export type SessionExpiredDialogResult = "login" | "logout";

export type ISessionExpiredDialogProps = IPortalPropsBase<SessionExpiredDialogResult | undefined>;

export interface IUserInfoProps extends IPortalPropsBase {
  userId: string;
};
