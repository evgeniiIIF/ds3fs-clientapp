import { ProxyBase, ResponseResult } from "@core/api";
import { keyCloakService } from "../../../auth/keyCloak.service";
import { 
  SearchParamsObject,
  ObjectPermissions,
  PrincipalType,
  TableItemsData,
  PermissionModel,
  ObjectPermissionsModel,
} from "../models/policy.model";

export class PolicyProxyService extends ProxyBase {
  async getPrincipalPermissions(
    type: PrincipalType,
    bucketId: string,
    folderId?: string
  ): Promise<ResponseResult<TableItemsData<PermissionModel>>> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.policyUrl(`${this.principalUrl(type)}actions${this.bucketUrl(bucketId)}${this.folderUrl(folderId)}`),
      options
    )
      .then(res => {
         return this.getResponseData<TableItemsData<PermissionModel>>(res);
      })
      .catch(e => {
        return this.getErrorResult<TableItemsData<PermissionModel>>(e.message);
      });

    return response;
  }

  async searchPrincipals<T>(type: PrincipalType, searchObject: SearchParamsObject): Promise<ResponseResult<TableItemsData<T>>> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const params = this.createSearchParams(searchObject);

    const response = await fetch(this.createUrl(`${this.principalUrl(type)}?${params.toString()}`), options)
      .then(res => {
         return this.getResponseData<TableItemsData<T>>(res);
      })
      .catch(e => {
        return this.getErrorResult<TableItemsData<T>>(e.message);
      });

    return response;
  }

  private createSearchParams(searchObject: SearchParamsObject): URLSearchParams {
    const params = new URLSearchParams();
    params.append("searchString", searchObject.searchString);
    params.append("pageIndex", searchObject.pageIndex.toString());
    params.append("pageSize", searchObject.pageSize.toString());

    return params;
  }  

  async addingUsersToGrantAccessRights(userIds: string[], bucketId: string, folderId?: string) {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify({
      validityPeriod: null,
      actions: [],
      userIds: userIds
    });
    await fetch(
      this.createUrl(`policy/users/bucket/${bucketId}${folderId ? "/folder/" + folderId : ""}`),
      options
    )
      .then(async res => this.processResponse(res));
  }

  async addingGroupsToGrantAccessRights(groupIds: string[], bucketId: string, folderId?: string) {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify({
      validityPeriod: null,
      actions: [],
      groupIds: groupIds
    });
    await fetch(
      this.createUrl(`policy/groups/bucket/${bucketId}${folderId ? "/folder/" + folderId : ""}`),
      options
    )
      .then(async res => this.processResponse(res));
  }

  async assigningUserRights(userId: string, bucketId: string, objectPermissions: ObjectPermissions, folderId?: string) {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify(objectPermissions);
    await fetch(
      this.createUrl(`policy/users/${userId}/bucket/${bucketId}${folderId ? "/folder/" + folderId : ""}`),
      options
    )
      .then(async res => this.processResponse(res));
  }

  async savePrincipalPermissions(type: PrincipalType, id: string, permissions: ObjectPermissions, bucketId: string, folderId?: string) {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify(permissions);
    await fetch(
      this.policyUrl(`${this.principalUrl(type, id)}/bucket/${bucketId}${this.folderUrl(folderId)}`),
      options
    )
      .then(async res => this.processResponse(res));
  }

  async getInheritedPermissions(type: PrincipalType, bucketId: string, folderId: string): Promise<ResponseResult<PermissionModel[]>> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.policyUrl(`${this.principalUrl(type)}inherited${this.bucketUrl(bucketId)}${this.folderUrl(folderId)}`), options)
      .then(res => {
        return this.getResponseData<PermissionModel[]>(res);
      })
      .catch(e => {
        return this.getErrorResult<PermissionModel[]>(e.message);
      });

    return response;
  }

  async assigningGroupRights(groupId: string, bucketId: string, objectPermissions: ObjectPermissions | null, folderId?: string) {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify(objectPermissions ?? {});
    await fetch(
      this.createUrl(`policy/groups/${groupId}/bucket/${bucketId}${folderId ? "/folder/" + folderId : ""}`),
      options
    )
      .then(async res => this.processResponse(res));
  }

  async deletingRights(Id: string, bucketId: string, folderId?: string) {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions("DELETE");
    await fetch(
      this.createUrl(`policy/${Id}/bucket/${bucketId}${folderId ? "/folder/" + folderId : ""}`),
      options
    )
      .then(async res => this.processResponse(res));
  }

  async getFoldersPermissons(principalId: string, principalType: PrincipalType, pageIndex: number, pageSize: number = 10): Promise<ResponseResult<TableItemsData<ObjectPermissionsModel>>> {
    const options: RequestInit = this.createRequestOptions();

    const res = await fetch(this.policyUrl(`folders/${principalType}?principalId=${principalId}&pageIndex=${pageIndex}&pageSize=${pageSize}`), options)
      .then(res => {
        return this.getResponseData<TableItemsData<ObjectPermissionsModel>>(res);
      })
      .catch(e => {
        return this.getErrorResult<TableItemsData<ObjectPermissionsModel>>(e.message);
      });

    return res;
  }

  async getUserBucketsPermissons(userId: string, principalType: PrincipalType, pageIndex: number, pageSize: number = 10): Promise<ResponseResult<TableItemsData<ObjectPermissionsModel>>> {
    const options: RequestInit = this.createRequestOptions();

    const res = await fetch(this.policyUrl(`buckets/${principalType}?principalId=${userId}&pageIndex=${pageIndex}&pageSize=${pageSize}`), options)
      .then(res => {
        return this.getResponseData<TableItemsData<ObjectPermissionsModel>>(res);
      })
      .catch(e => {
        return this.getErrorResult<TableItemsData<ObjectPermissionsModel>>(e.message);
      });

    return res;
  }

  private policyUrl(url: string) {
    return this.createUrl(`policy/${url}`);
  }

  private principalUrl(principalType: PrincipalType, principalId?: string) {
    return `${this.getPrincipalUrlPart(principalType)}/${principalId ?? ""}`;
  }

  private bucketUrl(bucketId?: string) {
    return `${bucketId ? "/bucket/" + bucketId : ""}`;
  }

  private folderUrl(folderId?: string) {
    return `${folderId ? "/folder/" + folderId : ""}`;
  }

  private getPrincipalUrlPart(principalType: PrincipalType): principalUrlPart {
    switch (principalType) {
      case PrincipalType.User:
        return "users";
      case PrincipalType.Group:
        return "groups";
      default:
        throw Error("unknown principalType");
    }
  }  
}

type principalUrlPart = "users" | "groups";

export const policyProxyService: PolicyProxyService = new PolicyProxyService();