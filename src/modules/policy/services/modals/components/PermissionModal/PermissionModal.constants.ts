import { PolicyActions } from "../../../../models/model";

export enum PermissionTableColumnType {
  action,
  permission,
  expiredDate
}

export interface ColumnDef {
  header: string;
  fieldName: string | PolicyActions;
  type: PermissionTableColumnType;
  width?: number;
}

export enum PermissionObject {
  All,
  Folder,
  Bucket,
}

export const permissionsSource = [
  { name: "Перемещение", fieldName: PolicyActions.MovingObjects, object: [PermissionObject.Bucket] },
  { name: "Загрузка", fieldName: PolicyActions.AddFiles, object: [PermissionObject.All] },
  { name: "Создание папки", fieldName: PolicyActions.AddFolders, object: [PermissionObject.All] },
  { name: "Скачивание", fieldName: PolicyActions.Download, object: [PermissionObject.All] },
  { name: "Просмотр", fieldName: PolicyActions.GetListObject, object: [PermissionObject.All] },
  { name: "Редактирование", fieldName: PolicyActions.EditFolder, object: [PermissionObject.All] },
  { name: "Удаление", fieldName: PolicyActions.DeleteFolder, object: [PermissionObject.All] },
  { name: "Просмотр версий", fieldName: PolicyActions.GetFileVersions, object: [PermissionObject.All] },
  { name: "Назначение прав", fieldName: PolicyActions.SetPermissions, object: [PermissionObject.All] },
];

const defaultColumns: ColumnDef[] = [
  { header: "Загрузка", fieldName: PolicyActions.AddFiles, type: PermissionTableColumnType.permission },
  { header: "Создание папки", fieldName: PolicyActions.AddFolders, type: PermissionTableColumnType.permission },
  { header: "Скачивание", fieldName: PolicyActions.Download, type: PermissionTableColumnType.permission },
  { header: "Просмотр", fieldName: PolicyActions.GetListObject, type: PermissionTableColumnType.permission },
  { header: "Просмотр файлов", fieldName: PolicyActions.GetObject, type: PermissionTableColumnType.permission },
  { header: "Редактирование папок", fieldName: PolicyActions.EditFolder, type: PermissionTableColumnType.permission },
  { header: "Редактирование файлов", fieldName: PolicyActions.EditFiles, type: PermissionTableColumnType.permission },
  { header: "Удаление", fieldName: PolicyActions.DeleteFolder, type: PermissionTableColumnType.permission },
  { header: "Просмотр версий", fieldName: PolicyActions.GetFileVersions, type: PermissionTableColumnType.permission },
  { header: "Назначение прав", fieldName: PolicyActions.SetPermissions, type: PermissionTableColumnType.permission },
  { header: "Дата окончания прав", fieldName: "date", type: PermissionTableColumnType.expiredDate, width: 130 },
];

export function getPermissionColumns() {
  return [...defaultColumns];
}

/* Функция фильтрации колонок */
function columnsFilter(columns: ColumnDef[], args?: { isVerBucket?: boolean }) {
  if (!args) return columns;
  const { isVerBucket } = args;

  return columns.filter((col) => !(!isVerBucket && col.fieldName === PolicyActions.GetFileVersions));
}

export function getUserColumns(forBucket: boolean, isVerBucket?: boolean) {
  const cols = forBucket ? getUserBucketColumns() : getUserFolderColumns();
  return columnsFilter(cols, { isVerBucket });
}

export function getGroupColumns(forBucket: boolean, isVerBucket?: boolean) {
  const cols = forBucket ? getGroupBucketColumns() : getGroupFolderColumns();
  return columnsFilter(cols, { isVerBucket });
}

export function getPrincipalPermissions(permissionObject: PermissionObject) {
  return permissionsSource.filter(t => t.object.includes(PermissionObject.All) || t.object.includes(permissionObject));
}

function getUserBucketColumns() {
  const columns: ColumnDef[] = [
    { header: "ФИО", fieldName: "name", type: PermissionTableColumnType.action, width: 270 },
    { header: "Перемещение", fieldName: PolicyActions.MovingObjects, type: PermissionTableColumnType.permission },
    ...defaultColumns
  ];
  return columns;
}

function getUserFolderColumns() {
  const columns: ColumnDef[] = [
    { header: "ФИО", fieldName: "name", type: PermissionTableColumnType.action, width: 270 },
    ...defaultColumns
  ];
  return columns;
}

export function getGroupBucketColumns() {
  const columns: ColumnDef[] = [
    { header: "Наименование", fieldName: "name", type: PermissionTableColumnType.action, width: 270 },
    { header: "Перемещение", fieldName: PolicyActions.MovingObjects, type: PermissionTableColumnType.permission },
    ...defaultColumns
  ];
  return columns;
}

export function getGroupFolderColumns() {
  const columns: ColumnDef[] = [
    { header: "Наименование", fieldName: "name", type: PermissionTableColumnType.action, width: 270 },
    ...defaultColumns
  ];
  return columns;
}