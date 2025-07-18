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

export interface IPermissionsDialogProps extends IDialogPropsBase {
  userId: string;
  userName: string;
  userLogin: string;
  principalType: PrincipalType;
}