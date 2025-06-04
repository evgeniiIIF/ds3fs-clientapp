import { FC, useEffect, useRef, useState, DragEvent, useMemo } from "react";
import { useObservable } from "@share/hooks";
import { WindowSize, globalService } from "@storage/services/globalService";
import { BucketTreeFolder, IBucketObjectsSource } from "@storage/models";
import { exploreStateService, NavigationState } from "@storage/states/exploreState.service";
import { StateType } from "@storage/states/model";
import { FileWithPath, uploadFileService } from "@storage/services";
import { UIMessage, UIText } from "@UIKit";
import { primaryTextProps, secondaryTextProps } from "@share/textProps";
import { Trans } from "react-i18next";
import { t } from "i18next";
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
  uploadFiles(fileList: FileList): void;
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
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [fileList, setFileList] = useState<FileList | null>(null);

  const folders = useMemo<string[]>(() => {
    if (!fileList) return [];

    const files = Array.from(fileList) as FileWithPath[];

    const getFilePath = (file: FileWithPath) => {
      const path = file?.path === undefined ? file.webkitRelativePath : file.path;

      if (path?.startsWith("./")) {
        return path.replace("./", "");
      }

      if (path?.startsWith("/")) {
        return path.slice(1);
      }

      return path;
    };

    const foldersArray = files
      .map(file => {
        const path = getFilePath(file);

        if (path === file.name) return "";

        const parts = path.split("/");
        parts.pop();

        return parts.join("/");
      })
      .filter((path) => (path !== undefined) && (path !== ""));

    return foldersArray
      .filter((folder, index, self) => self.indexOf(folder) === index)
      .map(folder => {
        const parts = folder.split("/");
        return parts[parts.length - 1];
      });
  }, [fileList]);

  const foldersCount = folders?.length || 0;
  const filesCount = fileList?.length || 0;
  const totalCount = foldersCount || filesCount ? foldersCount + filesCount : 0;

  const singleName = useMemo<string>(() => {
    if (totalCount === 1) {
      if (fileList?.length) {
        return fileList[0].name;
      }
      if (folders?.length) {
        return folders[0];
      }
    }

    if (foldersCount === 1) {
      return folders[0];
    }

    return "";
  }, [fileList, folders, totalCount, foldersCount]);

  const foldersWordAndCount = t("plurals.folders", {
    count: foldersCount,
  });
  const filesWordAndCount = t("plurals.files", {
    count: filesCount,
  });

  const getConfirmUploadKey = () => {
    if (totalCount === 1) {
      return foldersCount
        ? "plurals.confirmUploadSingleFolder"
        : "plurals.confirmUploadSingleFile";
    }
    if (foldersCount && filesCount) {
      if (foldersCount === 1 && filesCount === 1) return "plurals.confirmUploadSingleFileFromSingleDir";
      if (foldersCount === 1) return "plurals.confirmUploadFilesFromSingleDir";

      return "plurals.confirmUploadBoth";
    }
    if (foldersCount) {
      return "plurals.confirmUploadFolders";
    }
    if (filesCount) {
      return "plurals.confirmUploadFiles";
    }
  };

  const confirmUploadKey = getConfirmUploadKey();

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
    setFileList(null);

    if (e.dataTransfer) {
      setFileList(await uploadFileService.getDataTransferFiles(e.dataTransfer, e.type) as FileList);
      setIsDragged(false);
    }
  };

  const onDragOver = (e: DragEvent) => {
    e.stopPropagation();
    e.preventDefault();
  };

  const confirmUploadHandler = () => {
    if (!fileList) return;
    uploadFiles(fileList);
    closeModalHandler();
  };

  const closeModalHandler = () => {
    setIsModalOpen(false);
  };

  const windowSize = useObservable<WindowSize>(globalService.windowSize);

  useEffect(() => {
    if (!fileList) return;
    setIsModalOpen(true);
  }, [fileList]);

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

      <UIMessage
        isOpen={isModalOpen}
        onClose={closeModalHandler}
        title="Подтвердите загрузку"
        confirmButtonHandler={confirmUploadHandler}
      >
        <Trans
          i18nKey={confirmUploadKey}
          values={{
            name: singleName,
            singleFile: fileList?.length === 1 ? fileList[0].name : "",
            singleFolder: folders.length === 1 ? folders[0] : "",
            folders: foldersWordAndCount,
            files: filesWordAndCount,
          }}
          components={{
            1: <UIText {...primaryTextProps} />,
            2: <UIText {...secondaryTextProps} display="inline" />,
          }}
        />
      </UIMessage>
    </div>
  );
};
