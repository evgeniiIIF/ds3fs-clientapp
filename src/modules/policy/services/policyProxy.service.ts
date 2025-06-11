import { ProxyBase } from "@core/api";
import { keyCloakService } from "../../../auth/keyCloak.service";
import { IGroupItem, IPolicyActions, IPolicyActionsItemWithPrefix, IRightsObject, ISearchUserObject, IUserItem, IUsersResponse } from "../models/policy.model";

export class PolicyProxyService extends ProxyBase {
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

  async getPolicyInherited(bucketId: string, folderId: string): Promise<IPolicyActionsItemWithPrefix[]> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(this.createUrl(`policy/inherited/bucket/${bucketId}/folder/${folderId}`), options)
      .then(res => {
        return this.getResponseData<IPolicyActionsItemWithPrefix[]>(res);
      })
      .catch(() => {
        return this.getErrorResult<IPolicyActionsItemWithPrefix[]>("error");
      });

    const data = response.success && response.data ? response.data : [];
    return data;
  }

  async getUsers(searchObject: ISearchUserObject): Promise<IUsersResponse | null> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const params = new URLSearchParams();
    params.append("searchString", searchObject.searchString);
    params.append("pageIndex", searchObject.pageIndex.toString());
    params.append("pageSize", searchObject.pageSize.toString());

    const response = await fetch(this.createUrl(`users?${params.toString()}`), options)
      .then(res => {
         return this.getResponseData<IUsersResponse>(res);
      })
      .catch(() => {
        return this.getErrorResult<IUsersResponse>("error");
      });

    const data = response.success && response.data ? response.data : null;
    return data;
  }

  async getGroups(searchObject: ISearchUserObject): Promise<IUsersResponse | null> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const params = new URLSearchParams();
    params.append("searchString", searchObject.searchString);
    params.append("pageIndex", searchObject.pageIndex.toString());
    params.append("pageSize", searchObject.pageSize.toString());

    const response = await fetch(this.createUrl(`groups?${params.toString()}`), options)
      .then(res => {
         return this.getResponseData<IUsersResponse>(res);
      })
      .catch(() => {
        return this.getErrorResult<IUsersResponse>("error");
      });

    const data = response.success && response.data ? response.data : null;
    return data;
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

  async assigningUserRights(userId: string, bucketId: string, objects: IRightsObject | null, folderId?: string) {
    await keyCloakService.checkAuth();
    console.log("fdsfsdfsdfsdf");
    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify(objects ?? {});
    await fetch(
      this.createUrl(`policy/users/${userId}/bucket/${bucketId}${folderId ? "/folder/" + folderId : ""}`),
      options
    )
      .then(async res => this.processResponse(res));
  }

  async assigningGroupRights(groupId: string, bucketId: string, objects: IRightsObject | null, folderId?: string) {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions("POST");
    options.body = JSON.stringify(objects ?? {});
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

export const policyProxyService: PolicyProxyService = new PolicyProxyService();