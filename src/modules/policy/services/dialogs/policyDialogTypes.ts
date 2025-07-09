import { IDialogPropsBase } from "@common/dialogs/dialogTypes";
import { BucketTreeFolder } from "@storage/models";
import { PrincipalType } from "../../../policy/models/policy.model";

export interface IAccessRightsDialogProps extends IDialogPropsBase {
  bucketId: string;
  bucketName: string;
  folder: BucketTreeFolder | null;
}

export interface IAddParticipantsDialogProps extends IDialogPropsBase<IAddParticipantsDialogResult> {
  bucketId: string,
  folderId: string | undefined,
  principalType: PrincipalType;
}

export interface IAddParticipantsDialogResult {
  needReload: boolean;
}

export interface IUserPermissionsDialogProps extends IDialogPropsBase {
  bucketId: string,
  folderId: string | undefined,  
  userId: string;
  userName: string;
  userLogin: string
}