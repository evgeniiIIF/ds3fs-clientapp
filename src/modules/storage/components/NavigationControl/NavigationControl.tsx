import { FC } from "react";
import { SearchObjectModel } from "@storage/services/search.service";
import { BreadcrumbsPanelControl as  BreadcrumbsPanel } from "../BreadcrumbsPanelControl/BreadcrumbsPanelControl";
import { CurrentFilters } from "./components/CurrentFilters/CurrentFilters";

export interface INavigationControlProps {
  selectedFileName: string;
  onSearch: (searchObject: SearchObjectModel) => void;
}

export const NavigationControl: FC<INavigationControlProps> = ({
  selectedFileName,
  onSearch,
}) => {

  return (
    <>
      <BreadcrumbsPanel
        selectedFileName={selectedFileName}
      />
      <CurrentFilters onSearch={onSearch}/>
    </>
  );
};
