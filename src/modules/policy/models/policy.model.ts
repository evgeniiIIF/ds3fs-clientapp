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

export enum PrincipalUserType {
  Folders = "folders",
  Buckets = "buckets",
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