import { FC, useEffect, useState } from "react";
import { useObservable } from "@share/hooks";
import { BucketTree, BucketTreeFolder } from "@storage/models";
import { exploreStateService, NavigationState, runControlAction } from "@storage/states/exploreState.service";
import { ControlAction, StateType } from "@storage/states/model";
import { FoldersBreadcrumbs } from "./components/FoldersBreadcrumbs/FoldersBreadcrumbs";
import { SearchBreadcrumbs } from "./components/SearchBreadcrumbs/SearchBreadcrumbs";
import "./BreadcrumbsPanelControl.scss";
import { FileBreadcrumbs } from "./components/FileBreadcrumbs/FileBreadcrumbs";

export interface IBreadcrumbsPanelControlProps {
  bucketTree: BucketTree;
  selectedFolder: BucketTreeFolder | null;
  selectedFileName: string;
  searchQuery: string;
  onFolderClick(folder: BucketTreeFolder | null): void;
}

enum BreadcrumbPanels {
  Folders,
  Search,
  File
}

export const BreadcrumbsPanelControl: FC<IBreadcrumbsPanelControlProps> = ({
  bucketTree,
  selectedFolder,
  onFolderClick,
  selectedFileName,
  searchQuery,
}) => {
  const currentState = useObservable<NavigationState>(exploreStateService.currentState);
  const [type, setType] = useState<BreadcrumbPanels>(BreadcrumbPanels.Folders);
  const [filePropertyPart, setFilePropertyPart] = useState<string>("");

  useEffect(() => {
    setFilePropertyPart("");
    setType(BreadcrumbPanels.Folders);

    const viewFileVersion = currentState.stateType === StateType.FileView && currentState.hasStateParam("FileVerisons");

    if (currentState.hasStateType(StateType.Search)) {
      setType(BreadcrumbPanels.Search);
    }

    if (currentState.hasStateType(StateType.Search) && viewFileVersion) {
      setType(BreadcrumbPanels.File);
    }    

    if (viewFileVersion) {
      setFilePropertyPart("Версии");
    }
  }, [currentState]);

  const onFileClick = () => {
    runControlAction(ControlAction.SelectFile)
  }

  return (
    <div className="breadcrumbs-panel">
      {type === BreadcrumbPanels.Folders && <FoldersBreadcrumbs
        bucketTree={bucketTree}
        onFolderClick={onFolderClick}
        onFileClick={onFileClick}
        selectedFileName={selectedFileName}
        filePropertyPart={filePropertyPart}
        searchQuery={searchQuery}
        selectedFolder={selectedFolder}
      ></FoldersBreadcrumbs>}
      {type === BreadcrumbPanels.Search &&
        <SearchBreadcrumbs onReturnClick={() => onFolderClick(null)} searchQuery={searchQuery} />
      }
      {type === BreadcrumbPanels.File &&
        <FileBreadcrumbs
          onRootClick={() => onFolderClick(null)}
          onReturnClick={onFileClick}
          filePropertyPart={filePropertyPart}
          onFileClick={onFileClick}
          selectedFileName={selectedFileName}
          hasBackAction={true}
          hasRootAction={false}
        />
      }
    </div>
  );
};
