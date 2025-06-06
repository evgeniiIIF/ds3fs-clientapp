import { ProxyBase } from "@core/api";
import { keyCloakService } from "../../../auth/keyCloak.service";
import { IGroupItem, IPolicyActions, IPolicyActionsItem, IRightsObject, IUserItem } from "../models/policy.model";

export class PolicyService extends ProxyBase {
  async getPolicyUsersActions(bucketId: string, folderId?: string): Promise<IPolicyActions | null> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(this.createUrl(`policy/users/actions/bucket/${bucketId}${folderId ? "/folder/" + folderId : ""}`), options)
      .then(res => {
         return this.getResponseData<IPolicyActions>(res);
      })
      .catch(() => {
        return this.getErrorResult<IPolicyActions>("error");
      });
    const data = response.success && response.data ? response.data : null;
    return data;
  }

  async getPolicyGroupsActions(bucketId: string, folderId?: string): Promise<IPolicyActions | null> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(this.createUrl(`policy/groups/actions/bucket/${bucketId}${folderId ? "/folder/" + folderId : ""}`), options)
      .then(res => {
        return this.getResponseData<IPolicyActions>(res);
      })
      .catch(() => {
        return this.getErrorResult<IPolicyActions>("error");
      });

    const data = response.success && response.data ? response.data : null;
    return data;
  }

  async getPolicyInherited(bucketId: string, folderId: string): Promise<IPolicyActionsItem[]> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(this.createUrl(`policy/inherited/actions/bucket/${bucketId}/folder/${folderId}`), options)
      .then(res => {
        return this.getResponseData<IPolicyActionsItem[]>(res);
      })
      .catch(() => {
        return this.getErrorResult<IPolicyActionsItem[]>("error");
      });

    const data = response.success && response.data ? response.data : [];
    return data;
  }

  async getUsers(): Promise<IUserItem[]> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(this.createUrl("users"), options)
      .then(res => {
         return this.getResponseData<IUserItem[]>(res);
      })
      .catch(() => {
        return this.getErrorResult<IUserItem[]>("error");
      });

    const data = response.success && response.data ? response.data : [];
    return data;
  }

  async getGroups(): Promise<IGroupItem[]> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(this.createUrl("groups"), options)
      .then(res => {
         return this.getResponseData<IGroupItem[]>(res);
      })
      .catch(() => {
        return this.getErrorResult<IGroupItem[]>("error");
      });

    const data = response.success && response.data ? response.data : [];
    return data;
  }

  async assigningUserRights(userId: string, bucketId: string, objects: IRightsObject, folderId?: string) {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify(objects);
    await fetch(
      this.createUrl(`policy/users/${userId}/bucket/${bucketId}${folderId ? "/folder/" + folderId : ""}`),
      options
    )
      .then(async res => this.processResponse(res));
  }

  async assigningGroupRights(groupId: string, bucketId: string, objects: IRightsObject, folderId?: string) {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify(objects);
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
}

export const policyService: PolicyService = new PolicyService();