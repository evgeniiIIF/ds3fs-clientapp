
export enum StateType {
  Explore = "Explore",
  FileView = "FileView",
  FolderView = "FolderView",
  Search = "Search",
}
export enum DeviceSize {
  XL = "XL",
  LG = "LG",
  MD = "MD",
  SM = "SM",
}

export enum ControlAction {
  FolderClick = "FolderClick",
  RunSearch = "RunSearch",
  CloseSearch = "CloseSearch",
  SelectFolder = "SelectFolder",
  CloseSelectFolder = "CloseSelectFolder",
  SelectFile = "SelectFile",
  CloseFileProperties = "CloseFileProperties",
  ShowFileVersions = "ShowFileVersions",
  FileDeleted = "FileDeleted"
}

export declare type StateParams = "Properties" | "FileVerisons";
