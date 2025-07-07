import { ResponseResult } from "@core/api";
import { PolicyActions } from "../models/model";
import {  
  IGroupItem,
  IUserItem,
  ObjectPermissions,
  PermissionModel,
  PrincipalType,
  TableItemsData
} from "../models/policy.model";
import { policyProxyService } from "./policyProxy.service";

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

class AccessRightsService {
  public async getMembersAccessRight(principalType: PrincipalType, bucketId: string, folderId?: string): Promise<ResponseResult<ITableData[]>> {
    const response = await policyProxyService.getPrincipalPermissions(principalType, bucketId, folderId);
    const result: ResponseResult<ITableData[]> = {
      data: undefined,
      success: response.success,
      resultType: response.resultType
    };
    if (response.data) {
      result.data = this.transformServerResponseToTableData(response.data?.items);
    }
    return result;
  }

  public async searchPrincipals<T = IGroupItem | IUserItem>(
    principalType: PrincipalType,
    searchString: string,
    pageIndex: number,
    pageSize: number = 12
  ): Promise<ResponseResult<TableItemsData<T>>> {
    const searchObject = {
      searchString,
      pageIndex,
      pageSize
    };
    const response = await policyProxyService.searchPrincipals<T>(principalType, searchObject);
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

  public async assigningAccessRightsToMembers(
    data: ITableData[],
    valueAction: PolicyActions,
    itemId: string,
    memberId: string,
    principalType: PrincipalType,
    bucketId: string,
    folderId: string | undefined,
  ): Promise<ITableData[]> {
    const newData = data.map(folder => {
      folder.items = folder.items.map((item) => {
        if (item.id === itemId) {
          item.actions = item.actions.includes(valueAction)
            ? item.actions.filter(item => item !== valueAction)
            : [...item.actions, valueAction];
          const objectPermissions: ObjectPermissions = {
            validityPeriod: item.validityPeriod,
            actions: item.actions,
          };
          
          if (principalType === PrincipalType.User) {
            policyProxyService.assigningUserRights(memberId, bucketId, objectPermissions, folderId);
          } else {
            policyProxyService.assigningGroupRights(memberId, bucketId, objectPermissions, folderId);
          }
        }
        return item;
      });
      return folder;
    });

    return newData;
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
    const response = await policyProxyService.getInheritedPermissions(principalType, bucketId, folderId);
    const result: ResponseResult<ITableData[]> = {
      data: undefined,
      success: response.success,
      resultType: response.resultType
    };
    if (response.data) {
      result.data = this.transformServerResponseToTableData(response.data);
    }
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
          folderPrefix: (item as any).objectPrefix ?? "/",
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

    const resultArray = Object.values(groupedData);

    resultArray.sort((a, b) => {
      const depthA = a.folderPrefix.split("/").filter(Boolean).length;
      const depthB = b.folderPrefix.split("/").filter(Boolean).length;

      if (depthA !== depthB) return depthA - depthB;
      return a.folderPrefix.localeCompare(b.folderPrefix);
    });

    return resultArray;
  }
}

export const accessRightsService = new AccessRightsService();