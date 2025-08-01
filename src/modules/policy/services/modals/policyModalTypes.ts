import { IPortalPropsBase } from "@share/services";
import { BucketTreeFolder } from "@storage/models";
import { PrincipalType } from "../../models/policy.model";

export interface IAccessRightsDialogProps extends IPortalPropsBase {
  bucketId: string;
  bucketName: string;
  folder: BucketTreeFolder | null;
}

export interface IAddParticipantsDialogProps extends IPortalPropsBase<IAddParticipantsDialogResult> {
  bucketId: string,
  folderId: string | undefined,
  principalType: PrincipalType;
}

export interface IAddParticipantsDialogResult {
  needReload: boolean;
}

export interface IPermissionsDialogProps extends IPortalPropsBase {
  userId: string;
  userName: string;
  userLogin: string;
  principalType: PrincipalType;
}