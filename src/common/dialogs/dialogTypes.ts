export interface IDialogPropsBase<T = undefined> {
  resolve: (value?: T | PromiseLike<T>) => void;
}

export type SessionExpiredDialogResult = "login" | "logout";

export type ISessionExpiredDialogProps = IDialogPropsBase<SessionExpiredDialogResult | undefined>;

export interface IUserInfoDialogProps extends IDialogPropsBase {
  userId: string;
};