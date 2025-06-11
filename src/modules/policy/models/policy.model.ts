export enum ActionsAccessRightsEnum {
  None = 0,
  GetListObject = 2,
  GetObject = 4,
  GetListBucket = 8,
  AddFilesOrFolders = 16,
  EditFolder = 32,
  DeleteFolder = 64,
  Download = 128 ,
  SetPermissions = 256,
  GetFileVersions = 512,
  MovingObjects = 1024,
  EditFoldersOrFilesInFolder = 2048,
}

export interface IRightsObject {
  validityPeriod: Date | null;
  actions: ActionsAccessRightsEnum[];
}

export interface IPolicyActionsItem {
  id: string;
  principalId: string;
  objectId: string;
  objectName: string;
  objectPrefix: string | null;
  principalName: string;
  validityPeriod: Date | null;
  actions: ActionsAccessRightsEnum[];
}

export interface IPolicyActionsItemWithPrefix extends IPolicyActionsItem {
  objectPrefix: string;
}

export interface IPolicyActions {
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: IPolicyActionsItem[];
  hasPreviousPage: true;
  hasNextPage: false;
}

export interface IUsersResponse extends Omit<IPolicyActions, "items"> {
  items: IUserItem[];
}

export interface IUserItem {
  id: string;
  name: string;
  lastName: string;
  firstName: string;
  email: string;
}

// ToDo убрать лишнее из интерфейса
export interface IGroupItem {
  id: string;
  name: string;
  lastName: string;
  firstName: string;
  email: string;
}

export interface ISearchUserObject {
  searchString: string;
  pageIndex: number;
  pageSize: number;
}
// ToDo неуверен что это должно быть тут
export const actionsAccessRights = [
  ActionsAccessRightsEnum.GetListObject,
  ActionsAccessRightsEnum.EditFolder,
  ActionsAccessRightsEnum.DeleteFolder,
  ActionsAccessRightsEnum.Download,
  ActionsAccessRightsEnum.SetPermissions,
  ActionsAccessRightsEnum.GetFileVersions,
];