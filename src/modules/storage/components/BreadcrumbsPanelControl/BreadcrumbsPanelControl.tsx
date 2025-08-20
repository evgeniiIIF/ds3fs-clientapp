import { FC, useEffect, useState } from "react";
import { useObservable } from "@share/hooks";
import { useAppSelector } from "@storage/slices/store";
import { useLocation } from "react-router";
import { exploreStateService, NavigationState, runControlAction } from "@storage/states/exploreState.service";
import { ControlAction, StateType } from "@storage/states/model";
import { FoldersBreadcrumbs } from "./components/FoldersBreadcrumbs/FoldersBreadcrumbs";
import { SearchBreadcrumbs } from "./components/SearchBreadcrumbs/SearchBreadcrumbs";
import { FileBreadcrumbs } from "./components/FileBreadcrumbs/FileBreadcrumbs";
import "./BreadcrumbsPanelControl.scss";
import { NotificationsBreadcrumbs } from "./components/NotificationsBreadcrumbs/NotificationsBreadcrumbs";

export interface IBreadcrumbsPanelControlProps {
  selectedFileName?: string;
}

enum BreadcrumbPanels {
  Folders,
  Search,
  File,
  Notifications
}

export const BreadcrumbsPanelControl: FC<IBreadcrumbsPanelControlProps> = ({
  selectedFileName,
}) => {
  const currentState = useObservable<NavigationState>(exploreStateService.currentState);
  const { pathname } = useLocation();
  const { isSearch } = useAppSelector(state => state.bucketObjects.search);
  const [type, setType] = useState<BreadcrumbPanels>(BreadcrumbPanels.Folders);
  const [filePropertyPart, setFilePropertyPart] = useState<string>("");

  useEffect(() => {
    setFilePropertyPart("");
    setType(BreadcrumbPanels.Folders);

    const viewFileVersion = currentState.stateType === StateType.FileView && currentState.hasStateParam("FileVerisons");

    if (isSearch) {
      setType(BreadcrumbPanels.Search);
    }

    if (currentState.hasStateType(StateType.Search) && viewFileVersion) {
      setType(BreadcrumbPanels.File);
    }

    if (viewFileVersion) {
      setFilePropertyPart("Версии");
    }

    if (pathname.startsWith("/notifications")) {
      setType(BreadcrumbPanels.Notifications);
    }
  }, [currentState, isSearch, pathname]);

  const onFileClick = () => {
    runControlAction(ControlAction.SelectFile);
  };

  return (
    <div className="breadcrumbs-panel">
      {type === BreadcrumbPanels.Folders &&
        <FoldersBreadcrumbs
          onFileClick={onFileClick}
          selectedFileName={selectedFileName ?? ""}
          filePropertyPart={filePropertyPart}
        />}
      {type === BreadcrumbPanels.Search &&
        <SearchBreadcrumbs />
      }
      {type === BreadcrumbPanels.File &&
        <FileBreadcrumbs
          onReturnClick={onFileClick}
          filePropertyPart={filePropertyPart}
          onFileClick={onFileClick}
          selectedFileName={selectedFileName ?? ""}
          hasBackAction={true}
          hasRootAction={false}
        />
      }
      {type === BreadcrumbPanels.Notifications &&
        <NotificationsBreadcrumbs />
      }
    </div>
  );
};
