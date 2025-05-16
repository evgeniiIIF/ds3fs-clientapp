import { FC, useEffect, useRef, useState, DragEvent } from "react";
import { useObservable } from "@share/hooks";
import { WindowSize, globalService } from "@storage/services/globalService";
import { BucketTreeFolder, IBucketObjectsSource } from "@storage/models";
import { exploreStateService, NavigationState } from "@storage/states/exploreState.service";
import { StateType } from "@storage/states/model";
import { uploadFileService } from "@storage/services";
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
  uploadFiles(files: File[]): void;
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
  onLocationClick,
  uploadFiles
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const currentState = useObservable<NavigationState>(exploreStateService.currentState);

  const [type, setType] = useState<ExplorePanels>(ExplorePanels.Folders);
  const [showFileLocation, setShowFileLocation] = useState<boolean>(false);
  const [isDragged, setIsDragged] = useState<boolean>(false);
  const [scrollHeight, setScrollHeight] = useState<number>(0);

  const onDragEnter = (e: DragEvent) => {
    if (currentState.stateType !== StateType.Explore) {
      return;
    }

    e.preventDefault();
    setIsDragged(true);
  };

  const onDragLive = (e: DragEvent) => {
    e.preventDefault();
    setIsDragged(false);
  };

  const onDrop = async (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      const files = await uploadFileService.getAllFilesFromItems(e.dataTransfer.items);
      uploadFiles(files);
      setIsDragged(false);
    }
  };

  const onDragOver = (e: DragEvent) => {
    e.stopPropagation();
    e.preventDefault();
  };

  const windowSize = useObservable<WindowSize>(globalService.windowSize);


  useEffect(() => {
    if (scrollRef.current === null) return;
    const rect = scrollRef.current.getBoundingClientRect();
    setScrollHeight(window.innerHeight - rect.top);
  }, [windowSize.height]);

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
    <div className={`bucket-control__objects ${isDragged ? "drag-area" : ""}`}
      onDragEnter={(e) => onDragEnter(e)}
      ref={scrollRef}
      style={scrollHeight > 0 ? { height: `${scrollHeight}px` } : undefined}
    >
      <div className="bucket-control__objects__drop-zone"
        onDragLeave={(e) => onDragLive(e)}
        onDragEnd={(e) => onDragLive(e)}
        onDragOver={(e) => onDragOver(e)}
        onDrop={(e) => onDrop(e)}
      ></div>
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
        withSelection={currentState.hasStateType(StateType.Explore)}
      />}
      {type === ExplorePanels.FileVersions && <FileVersion />}
    </div>
  );
};
