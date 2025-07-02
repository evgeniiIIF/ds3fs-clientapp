import { FC } from "react";
import { BreadcrumbsPanelControl as  BreadcrumbsPanel } from "../BreadcrumbsPanelControl/BreadcrumbsPanelControl";
import { CurrentFilters } from "./components/CurrentFilters/CurrentFilters";

export interface INavigationControlProps {
  selectedFileName: string;
}

export const NavigationControl: FC<INavigationControlProps> = ({
  selectedFileName,
}) => {

  return (
    <>
      <BreadcrumbsPanel
        selectedFileName={selectedFileName}
      />
      <CurrentFilters/>
    </>
  );
};
