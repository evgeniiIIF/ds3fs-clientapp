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
}

export interface HierarchicalPermissionModel extends PermissionModel {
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

export enum PrincipalType {
  User = 0,
  Group = 1
}

export interface ObjectPermissonsModel {
  id: string;
  principalId: string;
  principalName: string;

  objectId: string;  
  ObjectName: string;
  objectPrefix: string;

  validityPeriod: string;

  actions: number[];
}