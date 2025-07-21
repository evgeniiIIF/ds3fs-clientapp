import { BucketTreeFolder } from "@storage/models";
import { DomPortalService } from "@share/services/portals/DomPortalService";
import { PrincipalType } from "modules/policy/models/policy.model";
import { IAccessRightsDialogProps, IAddParticipantsDialogProps, IAddParticipantsDialogResult, IUserPermissionsDialogProps } from "./policyDialogTypes";
import { PermissionModal } from "./components/PermissionModal/PermissionModal";
import { PermissionAddPanel } from "./components/PermissionModal/PermissionAddPanel/PermissionAddPanel";
import { UserPermissionsDialog } from "./components/UserPermissionsDialog/UserPermissionsDialog";

export class PolicyModalService extends DomPortalService {
  public static async showAccessRightsDialog(
    bucketId: string,
    bucketName: string,
    folder: BucketTreeFolder | null
  ) {
    const dialogId = "accessRightsDialog";
    const data = await this.open<IAccessRightsDialogProps>(
      dialogId,
      PermissionModal,
      {
        bucketId,
        bucketName,
        folder
      }
    );
    this.close(dialogId);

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
    this.close(dialogId);

    return data;
  }

  public static async showUserPermissionsDialog(
    userId: string,
    userName: string,
    userLogin: string
  ) {
    const dialogId = "userPermissionsDialog";
    const data = await this.open<IUserPermissionsDialogProps>(
      dialogId,
      UserPermissionsDialog,
      {
        userId,
        userName,
        userLogin
      }
    );
    this.close(dialogId);

    return data;
  }
}