import { PolicyActions } from "./model";

export interface ObjectPermissions {
  validityPeriod: Date | null;
  actions: PolicyActions[];
}

export interface PermissionModel extends ObjectPermissions {
  id: string;
  principalId: string;
  objectId: string;
  objectName: string;
  principalName: string;
  objectPrefix: string;
}

export interface TableItemsData<T> {
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;  
  hasPreviousPage: true;
  hasNextPage: false;
  items: T[];
}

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

export interface SearchParamsObject {
  searchString: string;
  pageIndex: number;
  pageSize: number;
}

export enum PrincipalUserType {
  Folders = "folders",
  Buckets = "buckets",
}

export enum PrincipalType {
  User = "users",
  Group = "groups"
}

export interface ObjectPermissionsModel {
  id: string;
  principalId: string;
  principalName: string;

  objectId: string;  
  objectName: string;
  objectPrefix: string;
  bucketName: string

  validityPeriod: string;

  actions: number[];
}