import { IDialogPropsBase } from "@common/dialogs/dialogTypes";
import { BucketTreeFolder } from "@storage/models";
import { AccessRightsTableTabs } from "./components/accessRightsDialog/AccessRightsDialog";

export interface IAccessRightsDialogProps extends IDialogPropsBase {
  bucketId: string;
  selectedFolder: BucketTreeFolder | null;
}

export interface IAddParticipantsDialogProps extends IDialogPropsBase {
  bucketId: string,
  folderId: string | undefined,
  membersWithAccessRights: string[];
  membersType: AccessRightsTableTabs;
}

// export type UnsavedChangesDialogReturn = {
//   needCancel: boolean;
//   hasChangesSaved: boolean
// }