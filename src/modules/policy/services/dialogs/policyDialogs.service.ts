import { DialogsService } from "@common/dialogs/dialogs.service";
import { BucketTreeFolder } from "@storage/models";
import { IAccessRightsDialogProps, IAddParticipantsDialogProps, IAddParticipantsDialogResult } from "./policyDialogTypes";
import { PermissionModal } from "./components/PermissionModal/PermissionModal";
import { PermissionAddPanel } from "./components/PermissionModal/PermissionAddPanel/PermissionAddPanel";
import { PrincipalType } from "../../../policy/models/policy.model";

export class PolicyDialogService extends DialogsService {
  public static async showAccessRightsDialog(
    bucketId: string,
    bucketName: string,
    folder: BucketTreeFolder | null
  ) {
    const dialogId = "accessRightsDialog";
    const data = await DialogsService.open<IAccessRightsDialogProps>(
      dialogId,
      PermissionModal,
      {
        bucketId,
        bucketName,
        folder
      }
    );
    DialogsService.close(dialogId);

    return data;
  }

  public static async showAddParticipantsDialog(
    principalType: PrincipalType,
    bucketId: string,
    folderId: string | undefined
  ): Promise<IAddParticipantsDialogResult> {
    const dialogId = "addParticipantsDialog";
    const data = await this.open<IAddParticipantsDialogProps, IAddParticipantsDialogResult>(
      dialogId,
      PermissionAddPanel,
      {
        bucketId: bucketId,
        folderId: folderId,
        principalType: principalType
      }
    );
    DialogsService.close(dialogId);

    return data;
  }
}