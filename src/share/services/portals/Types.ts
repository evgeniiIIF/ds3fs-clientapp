export interface IPortalPropsBase<T = undefined> {
  resolve: (value?: T | PromiseLike<T>) => void;
}
export interface IUserInfoDialogProps extends IPortalPropsBase {
  userId: string;
}