import { PaginationResult, ResponseResult } from "@core/api";
import { PolicyActions } from "../models/model";
import {  
  ObjectPermissions,
  PermissionModel,
} from "../models/policy.model";
import { policyProxyService } from "./policyProxy.service";
import { PrincipalType, IGroupItem, IUserItem } from "@share/models/member.model";
import { userProxyService } from "@share/services/userProxy.service";

export interface IMembersItem {
  id: string,
  login: string,
  firstName: string,
  lastName: string,
  email: string,
}

export interface ITableDataItem {
  id: string;
  principalId: string;
  principalName: string;
  actions: PolicyActions[];
  validityPeriod: Date | null;
}
export interface ITableData {
  folderName: string;
  folderId: string;
  folderPrefix: string
  items: ITableDataItem[];
}

export interface PermissionUpdateParams {
  itemId: string;
  memberId: string;
  principalType: PrincipalType;
  bucketId: string;
  folderId?: string;
}

export type ActionsUpdater = (currentActions: PolicyActions[]) => PolicyActions[];

class AccessRightsService {
  public async getMembersAccessRight(principalType: PrincipalType, bucketId: string, folderId?: string): Promise<ResponseResult<ITableData[]>> {
    const { data, success, resultType } = await policyProxyService.getPrincipalPermissions(principalType, bucketId, folderId);
    const result: ResponseResult<ITableData[]> = {
      data: data ? this.transformServerResponseToTableData(data.items) : undefined,
      success: success,
      resultType: resultType
    };
    
    return result;
  }

  public async searchPrincipals<T = IGroupItem | IUserItem>(
    principalType: PrincipalType,
    searchString: string,
    pageIndex: number,
    pageSize: number = 12
  ): Promise<ResponseResult<PaginationResult<T>>> {
    const searchObject = {
      searchString,
      pageIndex,
      pageSize
    };
    const response = await userProxyService.searchPrincipals<T>(principalType, searchObject);
    return response;
  }

  public async addingMembersToGrantAccessRights(selectedMembers: string[], principalType: PrincipalType, bucketId: string, folderId?: string) {
    try {
      await (
        principalType === PrincipalType.User
          ? policyProxyService.addingUsersToGrantAccessRights(selectedMembers, bucketId, folderId)
          : policyProxyService.addingGroupsToGrantAccessRights(selectedMembers, bucketId, folderId)
      );

    } catch (err) {
      console.log(err);
    }
  }

  public async savePrincipalPermissions(
    principalId: string,
    principalType: PrincipalType,
    permissions: ObjectPermissions,
    bucketId: string,
    folderId: string | undefined,
  ): Promise<void> {
    policyProxyService.savePrincipalPermissions(principalType, principalId, permissions, bucketId, folderId);
  }

  public async getInheritedPermissions(principalType: PrincipalType, bucketId: string, folderId: string): Promise<ResponseResult<ITableData[]>> {    
    const { data, success, resultType } = await policyProxyService.getInheritedPermissions(principalType, bucketId, folderId);
    const result: ResponseResult<ITableData[]> = {
      data: data ? this.transformServerResponseToTableData(data) : undefined,
      success: success,
      resultType: resultType
    };

    return result;
  }

  public async deletingMembersToGrantAccessRights(data: ITableData[], rightsObjectId: string, bucketId: string, folderId: string) {
    await policyProxyService.deletingRights(rightsObjectId, bucketId, folderId);
    const newData = data.map(folder => {
      if (folder.folderId === (folderId ? folderId : bucketId)) {
        folder.items = folder.items.filter(item => item.id !== rightsObjectId);
      }
      return folder;
    });
    return newData;
  }

  private transformServerResponseToTableData(serverData: PermissionModel[]): ITableData[] {
    const groupedData: Record<string, ITableData> = {};

    serverData.forEach(item => {
      if (!groupedData[item.objectId]) {
        groupedData[item.objectId] = {
          folderName: item.objectName,
          folderId: item.objectId,
          folderPrefix: item.objectPrefix,
          items: []
        };
      }

      groupedData[item.objectId].items.push({
        id: item.id,
        principalId: item.principalId,
        principalName: item.principalName,
        actions: item.actions,
        validityPeriod: item.validityPeriod ? new Date(item.validityPeriod) : null
      });
    });

      return Object.values(groupedData)
    .sort((a, b) => {
      const depthDiff = this.getFolderDepth(a.folderPrefix) - this.getFolderDepth(b.folderPrefix);
      return depthDiff !== 0 ? depthDiff : a.folderPrefix.localeCompare(b.folderPrefix);
    });
  }

  private getFolderDepth(prefix: string): number {
    return prefix.split("/").filter(Boolean).length;
  }
}

export const accessRightsService = new AccessRightsService();