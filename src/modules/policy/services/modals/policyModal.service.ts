import { BucketTreeFolder } from "@storage/models";
import { DomPortalService } from "@share/services/portals/DomPortalService";
import { PrincipalType } from "@share/models/member.model";
import { IAccessRightsDialogProps, IPermissionsDialogProps } from "./policyModalTypes";
import { PermissionModal } from "./components/PermissionModal/PermissionModal";
import { PermissionsDialog } from "./components/PermissionsDialog/PermissionsDialog";

export class PolicyModalService extends DomPortalService {
  public static async showAccessRightsDialog(
    bucketId: string,
    bucketName: string,
    folder: BucketTreeFolder | null,
    isVerBucket?: boolean,
  ) {
    const dialogId = "accessRightsDialog";
    const data = await this.open<IAccessRightsDialogProps>(
      dialogId,
      PermissionModal,
      {
        bucketId,
        bucketName,
        folder,
        isVerBucket,
      }
    );
    this.close(dialogId);

    return data;
  }

  public static async showPermissionsDialog(
    userId: string,
    userName: string,
    userLogin: string,
    principalType: PrincipalType,
  ) {
    const dialogId = "userPermissionsDialog";
    const data = await this.open<IPermissionsDialogProps>(
      dialogId,
      PermissionsDialog,
      {
        userId,
        userName,
        userLogin,
        principalType
      }
    );
    this.close(dialogId);

    return data;
  }
}