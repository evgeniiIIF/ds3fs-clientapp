export interface IUserItem {
  id: string;
  name: string;
  lastName: string;
  firstName: string;
  email: string;
}

export interface IGroupItem {
  id: string;
  name: string;
  description: string;  
}

export enum PrincipalType {
  User = "users",
  Group = "groups"
}

export interface SearchParamsObject {
  searchString: string;
  pageIndex: number;
  pageSize: number;
}