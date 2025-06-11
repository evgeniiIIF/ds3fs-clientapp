import { DialogsService } from "@common/dialogs/dialogs.service";
import { IAccessRightsDialogProps, IAddParticipantsDialogProps } from "./policyDialogTypes";
import { AccessRightsDialog, AccessRightsTableTabs } from "./components/accessRightsDialog/AccessRightsDialog";
import { BucketTreeFolder } from "@storage/models";
// import { AddParticipantsDialog } from "./components/addParticipantsDialog/AddParticipantsDialog";
import { PermissionModal } from "./components/PermissionModal/PermissionModal";
import { PermissionAddPanel } from "./components/PermissionModal/PermissionAddPanel/PermissionAddPanel";

export class PolicyDialogService extends DialogsService {
  

  public static async showAccessRightsDialog(
    bucketId: string,
    selectedFolder: BucketTreeFolder | null
  ) {
    const dialogId = "accessRightsDialog";
    const data = await DialogsService.open<IAccessRightsDialogProps>(
      dialogId,
      // AccessRightsDialog,
      PermissionModal,
      { bucketId: bucketId, selectedFolder: selectedFolder }
    );
    DialogsService.close(dialogId);

    return data;
  }

   public static async showAddParticipantsDialog(
    bucketId: string,
    folderId: string | undefined,
    membersType: AccessRightsTableTabs,
  ) {
    const dialogId = "addParticipantsDialog";
    const data = await DialogsService.open<IAddParticipantsDialogProps>(
      dialogId,
      PermissionAddPanel,
      { 
        bucketId: bucketId,
        folderId: folderId,
        membersType: membersType
      }
    );
    DialogsService.close(dialogId);

    return data;
  }
}