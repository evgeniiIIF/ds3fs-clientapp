import { BucketTreeFolder } from "@storage/models";
import { actionsAccessRights, ActionsAccessRightsEnum, IPolicyActionsItem, IUserItem, IUsersResponse } from "../models/policy.model";
import { AccessRightsTableTabs } from "./dialogs/components/accessRightsDialog/AccessRightsDialog";
import { policyProxyService } from "./policyProxy.service";

export interface IMembersItem {
  id: string,
  login: string,
  firstName: string,
  lastName: string,
  email: string,
}

export interface ITableDataItemActions {
  type: ActionsAccessRightsEnum;
  isChecked: boolean;
}

export interface ITableDataItem {
  id: string;
  principalId: string;
  principalName: string;
  actions: ITableDataItemActions[];
  validityPeriod: Date | null;
}
export interface ITableData {
  folderName: string;
  folderId: string;
  folderPrefix: string
  items: ITableDataItem[];
}

class AccessRightsService  {
  public async getMembersAccessRight(membersType: AccessRightsTableTabs, bucketId: string, folderId?: string): Promise<ITableData[] | null> {
    try {
      const response = await (
        membersType === AccessRightsTableTabs .USERS
          ? policyProxyService.getPolicyUsersActions(bucketId, folderId)
          : policyProxyService.getPolicyGroupsActions(bucketId, folderId)
      );
      if (response) {
        const tableData = this.transformServerResponseToTableData(response.items);
        return tableData;
      }
      return null;
    } catch (err) {
      console.log(err);
      return null;
    }
  }

  public async getInheritedMembersAccessRight(bucketId: string, folderId: string): Promise<ITableData[] | null> {
    try {
      const response = await policyProxyService.getPolicyInherited(bucketId, folderId);
      if (response) {
        const tableData = this.transformServerResponseToTableData(response);
        return tableData;
      }
      return null;
    } catch (err) {
      console.log(err);
      return null;
    }
  }

  public async getMembers(
    membersType: AccessRightsTableTabs,
    searchString : string,
    pageIndex: number,
    pageSize: number
  ): Promise<IUsersResponse | null> {
    const searchObject = {
      searchString, 
      pageIndex,
      pageSize
    };
    const response = await (
      membersType === AccessRightsTableTabs.USERS 
      ? policyProxyService.getUsers(searchObject)
      : policyProxyService.getGroups(searchObject)
    );
    if (response) {
      const items: IUserItem[] = response.items.map(item => {
        return {
          id: item.id,
          name: item.name,
          firstName: item.firstName,
          lastName: item.lastName,
          email: item.email
        };
      });
      return {
        ...response,
        items: items,
      };
    }
    return null;
    
    // return response.map(item => {
    //   return {
    //     id: item.id,
    //     login: item.name,
    //     firstName: item.firstName,
    //     lastName: item.lastName,
    //     email: item.email
    //   };
    // });
  }

  public async addingMembersToGrantAccessRights(selectedMembers: string[], membersType: AccessRightsTableTabs, bucketId: string, folderId?: string) {
    try {
      const promises = selectedMembers.map(async (item) => {
        if (membersType === AccessRightsTableTabs.USERS) {
          return await policyProxyService.assigningUserRights(item, bucketId, null, folderId);
        } else {
          return await policyProxyService.assigningGroupRights(item, bucketId, null, folderId);
        }
      });
      // необходимо, чтобы не дать окну закрыться до того как вернуться все ответы
      await Promise.all(promises);
    } catch (err) {
      console.log(err);
    }
  }

  public async assigningAccessRightsToMembers(
    data: ITableData[],
    valueAction: ITableDataItemActions,
    // valueValidityPeriod: Date,
    participant: ITableDataItem,
    membersType: AccessRightsTableTabs,
    bucketId: string,
    folderId: string | undefined,
  ): Promise<ITableData[]> {
    const newData = data.map(folder => {
      folder.items = folder.items.map((item) => {
        if (item.id === participant.id) {
          item.actions = item.actions.map(action => {
            if (valueAction.type === action.type) {
              return {
                type: action.type,
                isChecked: !valueAction.isChecked
              };
            }
            return action;
          });
          const rightObject = {
            validityPeriod: item.validityPeriod,
            actions: item.actions.flatMap(userAction =>
              userAction.isChecked ? [userAction.type] : []
            ),
          };
          if (membersType === AccessRightsTableTabs.USERS) {
            policyProxyService.assigningUserRights(participant.principalId, bucketId, rightObject, folderId);
          } else {
            policyProxyService.assigningGroupRights(participant.principalId, bucketId, rightObject, folderId);
          }
        }
        return item;
      });
      return folder;
    });

    return newData;
  }

  public async deletingMembersToGrantAccessRights(data: ITableData[], rightsObjectId: string, bucketId: string, selectedFolder: BucketTreeFolder | null) {
    await policyProxyService.deletingRights(rightsObjectId, bucketId, selectedFolder?.id);
    const newData = data.map(folder => {
      if (folder.folderId === (selectedFolder?.id ?? bucketId)) {
        folder.items = folder.items.filter(item => item.id !== rightsObjectId);
      }
      return folder;
    });
    return newData;
  }

  private transformServerResponseToTableData(serverData: IPolicyActionsItem[]): ITableData[] {  
    const groupedData: Record<string, ITableData> = {};
  
    serverData.forEach(item => {
      if (!groupedData[item.objectId]) {
        groupedData[item.objectId] = {
          folderName: item.objectName,
          folderId: item.objectId,
          folderPrefix: item.objectPrefix ?? "/",
          items: []
        };
      }
  
      const transformedActions: ITableDataItemActions[] = actionsAccessRights.map(right => {
        return { 
          type: right,
          isChecked: item.actions.includes(right)
        };
      });
  
      groupedData[item.objectId].items.push({
        id: item.id,
        principalId: item.principalId,
        principalName: item.principalName,
        actions: transformedActions,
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