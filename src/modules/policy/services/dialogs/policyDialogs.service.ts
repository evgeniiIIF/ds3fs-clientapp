import { DialogsService } from "@common/dialogs/dialogs.service";
import { IAccessRightsDialogProps, IAddParticipantsDialogProps } from "./policyDialogTypes";
import { AccessRightsDialog, AccessRightsTableTabs } from "./components/accessRightsDialog/AccessRightsDialog";
import { BucketTreeFolder } from "@storage/models";
import { AddParticipantsDialog } from "./components/addParticipantsDialog/AddParticipantsDialog";

export class PolicyDialogService extends DialogsService {
  

  public static async showAccessRightsDialog(
    bucketId: string,
    selectedFolder: BucketTreeFolder | null
  ) {
    const dialogId = "accessRightsDialog";
    const data = await DialogsService.open<IAccessRightsDialogProps>(
      dialogId,
      AccessRightsDialog,
      { bucketId: bucketId, selectedFolder: selectedFolder }
    );
    DialogsService.close(dialogId);

    return data;
  }

   public static async showAddParticipantsDialog(
    bucketId: string,
    folderId: string | undefined,
    membersWithAccessRights: string[],
    membersType: AccessRightsTableTabs,
  ) {
    const dialogId = "addParticipantsDialog";
    const data = await DialogsService.open<IAddParticipantsDialogProps>(
      dialogId,
      AddParticipantsDialog,
      { 
        bucketId: bucketId,
        folderId: folderId,
        membersWithAccessRights: membersWithAccessRights,
        membersType: membersType
      }
    );
    DialogsService.close(dialogId);

    return data;
  }
}