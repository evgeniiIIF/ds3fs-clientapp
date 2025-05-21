import { FC } from "react";
import { IBucketFolderViewModel } from "@storage/models/bucketFolderViewModel";
import { SearchObjectModel } from "@storage/services/search.service";
import { BreadcrumbsPanelControl as  BreadcrumbsPanel } from "../BreadcrumbsPanelControl/BreadcrumbsPanelControl";
import { CurrentFilters } from "./components/CurrentFilters/CurrentFilters";

export interface INavigationControlProps {
  selectedFolder: IBucketFolderViewModel | null;
  selectedFileName: string;
  onFolderClick(folderPrefix: string): void;
  onSearch: (searchObject: SearchObjectModel) => void;
}

export const NavigationControl: FC<INavigationControlProps> = ({
  selectedFolder,
  onFolderClick,
  selectedFileName,
  onSearch,
}) => {

  return (
    <>
      <BreadcrumbsPanel
        selectedFolder={selectedFolder}
        selectedFileName={selectedFileName}
        onFolderClick={onFolderClick}
      />
      <CurrentFilters onSearch={onSearch}/>
    </>
  );
};
