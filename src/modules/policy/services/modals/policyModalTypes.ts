import { PrincipalType } from "@share/models/member.model";
import { IPortalPropsBase } from "@share/services";
import { BucketTreeFolder } from "@storage/models";

export interface IAccessRightsDialogProps extends IPortalPropsBase {
  bucketId: string;
  bucketName: string;
  folder: BucketTreeFolder | null;
  isVerBucket?: boolean;
}

export interface IPermissionsDialogProps extends IPortalPropsBase {
  userId: string;
  userName: string;
  userLogin: string;
  principalType: PrincipalType;
}