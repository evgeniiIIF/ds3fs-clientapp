import { FC, useEffect, useState } from "react";
import { useObservable } from "@share/hooks";
import { BucketTreeFolder, IBucketObjectsSource } from "@storage/models";
import { exploreStateService, NavigationState } from "@storage/states/exploreState.service";
import { StateType } from "@storage/states/model";
import { BucketObjectsList } from "../BucketObjectsControl/BucketObjectsList";
import { IFileStateData } from "../BucketObjectsControl/model";
import { FileVersion } from "../FileVersion/FileVersion";

export interface IBucketObjectsExplorerControlProps {
  selectedFolders: BucketTreeFolder[];
  dataSource: IBucketObjectsSource;
  singleSelectedFile: string;
  isLoading: boolean;
  onFolderClick(folder: BucketTreeFolder): void;
  onFileSelectionChanged(data: IFileStateData[]): void;
  onSelectSingleFile(fileFullName: string): void;
  onLocationClick(fileFullName: string): void;
  handleFolderSelectionClick(
    folder: BucketTreeFolder,
    isChecked: boolean
  ): void;
  selectAllFolders: (isChecked: boolean) => void;
  setAllSelected: (value: boolean) => void;
  allSelected: boolean;
  emptyFolderCaption: string;
}

enum ExplorePanels {
  Folders,
  FileVersions
}

export const BucketObjectsExplorerControl: FC<IBucketObjectsExplorerControlProps> = ({
  dataSource,
  selectedFolders,
  singleSelectedFile,
  isLoading,
  allSelected,
  onFolderClick,
  onFileSelectionChanged,
  onSelectSingleFile,
  handleFolderSelectionClick,
  selectAllFolders,
  setAllSelected,
  emptyFolderCaption,
  onLocationClick
}) => {
  const currentState = useObservable<NavigationState>(exploreStateService.currentState);

  const [type, setType] = useState<ExplorePanels>(ExplorePanels.Folders);
  const [showFileLocation, setShowFileLocation] = useState<boolean>(false);

  useEffect(() => {
    switch (currentState.stateType) {
      case StateType.FileView:
        if (currentState.params.some(t => t === "FileVerisons")) {
          setType(ExplorePanels.FileVersions);
        } else if (currentState.params.some(t => t === "Properties")) {
          setType(ExplorePanels.Folders);
        }
        break;
      default:
        setType(ExplorePanels.Folders);
        break;
    }
    setShowFileLocation(currentState.hasStateType(StateType.Search));
  }, [currentState]);

  return (
    <>
      {type === ExplorePanels.Folders && <BucketObjectsList
        selectedFolders={selectedFolders}
        singleSelectedFile={singleSelectedFile}
        onFileSelectionChanged={onFileSelectionChanged}
        dataSource={dataSource}
        isLoading={isLoading}
        onFolderClick={onFolderClick}
        onSelectSingleFile={onSelectSingleFile}
        handleFolderSelectionClick={handleFolderSelectionClick}
        selectAllFolders={selectAllFolders}
        allSelected={allSelected}
        setAllSelected={setAllSelected}
        emptyFolderCaption={emptyFolderCaption}
        showFileLocation={showFileLocation}
        onLocationClick={onLocationClick}
        withSelection={currentState.stateType === StateType.Explore}
      />}
      {type === ExplorePanels.FileVersions && <FileVersion />}
    </>
  );
};
