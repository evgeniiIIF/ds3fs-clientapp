import { FC, useState, useCallback, useEffect, useMemo } from "react";
import {
  BucketFileModel,
  BucketFolderModel,
  BucketTree,
  BucketTreeFile,
  BucketTreeFolder,
  createBucketTreeFile,
  createBucketTreeFolder,
  findTreeFolder,
  IBucketObjectsSource,
  mergeFolders,
} from "@storage/models";
import { useObservable } from "@share/hooks";
import {
  bucketObjectsLoaderService,
  ExplorerFileContent, fileVersionService,
  objectsExplorerService,
  storageService,
  UploadEvent,
  uploadFileService
} from "@storage/services";
import {
  BreadcrumbsPanelControl as BreadcrumbsPanel,
  BucketObjectsTreeControl,
  CreateFolderDialog,
  ConfirmDeleteObjectsDialog,
  SelectedFilePanel
} from "@storage/components";
import { SplitPanel } from "@core/layout";
import { getFileNameByPrefix } from "@share/helpers/fileNames.helper";
import { debounce } from "@storage/helper";
import { exploreStateService, NavigationState, runControlAction } from "@storage/states/exploreState.service";
import { createFolderByPrefix } from "@storage/models/bucketFolderViewModel";
import { FileVersionsModal } from "@storage/components/FileVersion/FileVersionModal/FileVersionModal";
import { ControlAction, StateType } from "@storage/states/model";
import { useBucketName } from "@storage/hooks/useBucket";
import { useTranslation } from "react-i18next";
import { BucketObjectsActionsControl } from "../BucketObjectsActionsControl/BucketObjectsActionsControl";
import { BucketObjectsExplorerControl } from "../BucketObjectsExplorerControl/BucketObjectsExplorerControl";
import "./BucketObjects.scss";

interface ISearchResults {
  files: BucketTreeFile[];
  folders: BucketTreeFolder[];
}

export const BucketObjects: FC = () => {
  const bucketName = useBucketName();
  const { t } = useTranslation();

  const currentState = useObservable<NavigationState>(exploreStateService.currentState);
  const uploadDataEvent = useObservable<UploadEvent>(uploadFileService.uploadDataEvent);

  const initTree = (): BucketTree => {
    return {
      name: "",
      prefix: "",
      files: [],
      folders: []
    };
  };

  const createEmptyDataSource = (): IBucketObjectsSource => {
    return {
      files: [],
      folders: []
    };
  };

  const [bucketTree, setBucketTree] = useState<BucketTree>(initTree());
  const [selectedFolder, setSelectedFolder] = useState<BucketTreeFolder | null>(null);
  const [selectedFolders, setSelectedFolders] = useState<BucketTreeFolder[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<BucketTreeFile[]>([]);
  const selectedSingleFile = useObservable<ExplorerFileContent | undefined>(objectsExplorerService.selectedSingleFile);
  const [isLoadingDelete, setIsLoadingDelete] = useState<boolean>(false);
  const [isOpenCreateFolderDialog, setIsOpenCreateFolderDialog] = useState(false);
  const [isOpenDeleteModal, setIsOpenDeleteModal] = useState<boolean>(false);
  const [isOpenDeleteSimpleModal, setIsOpenSimpleDeleteModal] = useState<boolean>(false);
  const [allSelected, setAllSelected] = useState<boolean>(false);
  const [searchResults, setSearchResults] = useState<ISearchResults>({ files: [], folders: [] });
  const [searchQuery, setSearchQuery] = useState("");
  const [isChangingDataSource, setIsChangingDataSource] = useState<boolean>(false);
  const [isRequestRunning, setIsRequestRunning] = useState<boolean>(false);
  const showFileVersions = useObservable<boolean>(fileVersionService.showFileVersion);

  const prefix = selectedFolder?.prefix ?? "";

  const toggleSearchOpen = () => {
    setSearchQuery("");
    clearSearchResult();
    if (currentState.hasStateType(StateType.Search)) {
      runControlAction(ControlAction.CloseSearch);
    }
  };

  const clearSearchResult = () => {
    setSearchResults(createEmptyDataSource);
  }

  const objectsDataSource = currentState.hasStateType(StateType.Search)
    ? { ...searchResults }
    : (selectedFolder ? selectedFolder : bucketTree);

  const updateTreeWithObjects = useCallback(
    (folders: BucketTreeFolder[], files: BucketTreeFile[]) => {
      if (!selectedFolder) {
        setBucketTree((prev: BucketTree) => {
          const lBucketTree: BucketTree = {
            ...prev,
            folders: [...mergeFolders(prev.folders, folders)],
            files: files,
          };
          return lBucketTree;
        });
      } else {
        setBucketTree((prev: BucketTree) => {
          selectedFolder.folders = [...mergeFolders(selectedFolder.folders, folders)];
          selectedFolder.files = [...files];
          return { ...prev };
        });
      }
    }, [selectedFolder]);

  const loadBucketObjects = useCallback(async (bucketId: string, prefix: string, checkExitRequest: boolean = false) => {
    if (isRequestRunning && checkExitRequest) {
      return;
    }
    try {
      setIsRequestRunning(true);
      const objects = await bucketObjectsLoaderService.listObjects2(bucketId, prefix);
      const folders = objects.folders.map((t) => createBucketTreeFolder(t as BucketFolderModel));
      const files = objects.files.map((t) => createBucketTreeFile(t as BucketFileModel));
      updateTreeWithObjects(folders, files);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Error in list objects", err);
    } finally {
      setIsRequestRunning(false);
    }
  }, [updateTreeWithObjects]);

  const handleSearch = async (searchString: string) => {
    try {
      runControlAction(ControlAction.RunSearch);
      setIsRequestRunning(true);
      clearSearchResult();
      setSearchQuery(searchString);
      const searchResults = await storageService.searchObjects(bucketName, searchString);
      const files: BucketTreeFile[] = searchResults.files.map(createBucketTreeFile);
      const folders: BucketTreeFolder[] = searchResults.folders.map(createBucketTreeFolder);
      setSearchResults({ files, folders });
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Search failed:", error);
    } finally {
      setIsRequestRunning(false);
    }
  };

  const onDataSourceChanged = () => {
    setIsRequestRunning(false);
    setSelectedFiles([]);
    setSelectedFolders([]);
    objectsExplorerService.clearSingleFileSelection();
    setIsChangingDataSource(false);
  }

  useEffect(() => {
    onDataSourceChanged();
  }, [selectedFolder]);

  useEffect(() => {
    (async () => {
      await loadBucketObjects(bucketName, selectedFolder?.prefix ?? "");
    })();
  }, [bucketName, selectedFolder]);

  const refresh = async () => {
    await loadBucketObjects(bucketName, prefix, true);
  };

  const debouncedRefresh = useCallback(
    debounce(() => {
      refresh();
    }, 5000),
    [refresh]
  );  

  const handleFolderClick = async (folder: BucketTreeFolder | null, reload: boolean = false) => {
    const clickFolderPrefix = folder?.prefix ?? "";
    const folderIsChanged = clickFolderPrefix !== selectedFolder?.prefix;
    runControlAction(ControlAction.FolderClick);
    setIsChangingDataSource((reload || !folderIsChanged) ? false : true);
    setSelectedFolder(folder);
    clearSearchResult();

    if (reload) {
      await loadBucketObjects(bucketName, prefix);
    }
  };

  const handleBreadcrumsFolderClick = async (folderPrefix: string) => {
    runControlAction(ControlAction.FolderClick);
    clearSearchResult();

    const folderIsChanged = folderPrefix !== selectedFolder?.prefix;
    if (folderIsChanged) {
      let treeFolder = findTreeFolder(bucketTree, folderPrefix);
      if (!treeFolder) {
        const folder = createFolderByPrefix(folderPrefix);
        treeFolder = {
          ...folder,
          files: [],
          folders: []
        }
      }
      setIsChangingDataSource(true);
      setSelectedFolder(treeFolder);
    } else {
      await loadBucketObjects(bucketName, prefix);
    }
  }

  const handleTreeFolderClick = async (folder: BucketTreeFolder | null) => {
    await handleFolderClick(folder, !folder && !selectedFolder?.prefix);
  }

  const handleSingleFileClick = (fileFullName: string) => {
    runControlAction(ControlAction.SelectFile);
    objectsExplorerService.selectSingleFile(bucketName, fileFullName);
  };

  //ToDo: пока сомнительно такая реализация. Объект не "из дерева". Хотя при поиске он тоже не "из дерева"
  // Возможно такая папка есть в дерево и уже с файлами. Можно на нее перевести ВЫбор
  const handleFileLocationClick = (folderPrefix: string) => {        
    const folder = createFolderByPrefix(folderPrefix);
    const treeFolder: BucketTreeFolder | null = folderPrefix ? {
      files: [],
      folders: [],
      name: folder.name,
      prefix: folder.prefix
    }: null;
    handleTreeFolderClick(treeFolder);
  }

  useEffect(() => {
    if (!currentState.hasStateType(StateType.FileView)
      || currentState.stateType === StateType.Search) {
      objectsExplorerService.clearSingleFileSelection();
    }
  }, [currentState]);

  const uploadFiles = (fileList: FileList) => {
    if (fileList) {
      const files: File[] = [];
      for (let i = 0; i < fileList.length; i++) {
        files.push(fileList[i]);
      }

      if (!files.length) {
        return;
      }

      uploadFileService.setUploadingPanelState(true);
      uploadFileService.uploadFiles(bucketName, prefix, files, debouncedRefresh, () => { });
    }
  };

  useEffect(() => {
    //ToDo: вопрос, где должна быть проверка на совпадение того, куда загрузили файл и где сейчас находимся.
    // возможно внутри, так как за время ожидания папка могла поменяться.
    if (uploadDataEvent.prefix !== null && uploadDataEvent.prefix === prefix) {
      debouncedRefresh();
    }
  }, [uploadDataEvent])

  const deleteBucketObjectItems = async () => {
    const itemsToDelete: string[] = [
      ...selectedFiles.map((t) => `${selectedFolder?.prefix ?? ""}${t.name}`),
      ...selectedFolders.map((t) => `${t.prefix}`),
    ];
    setIsLoadingDelete(true);
    await storageService.removeObjects(bucketName, itemsToDelete);
    await refresh();
    setSelectedFiles([]);
    setSelectedFolders([]);
    setIsLoadingDelete(false);
    setIsOpenDeleteModal(false);
    setAllSelected(false);
  };

  const deleteSimpleFile = async () => {
    if (!selectedSingleFile) {
      return;
    }
    setIsLoadingDelete(true);
    await storageService.removeObjects(bucketName, [selectedSingleFile.fullName]);
    runControlAction(ControlAction.FileDeleted);
    if (currentState.stateType === StateType.Search) {
      handleSearch(searchQuery);
      objectsExplorerService.clearSingleFileSelection();
    } else {
      await refresh();
    }

    setSelectedFiles([]);
    setSelectedFolders([]);
    setIsLoadingDelete(false);
    setIsOpenSimpleDeleteModal(false);
    setAllSelected(false);
  };

  const handleCloseCreateFolderDialog = async (name: string) => {
    setIsOpenCreateFolderDialog(false);
    if (name) {
      const parentFolder = selectedFolder ? selectedFolder : bucketTree;
      const folderPrefix = `${parentFolder.prefix}${name}/`;
      const response = await storageService.createFolder(
        bucketName,
        folderPrefix
      );
      if (response.ok) {
        const item = {
          name: name,
          prefix: folderPrefix,
          folders: [],
          files: [],
        };
        updateTreeWithObjects(
          [...parentFolder.folders, item],
          [...parentFolder.files]
        );
        handleFolderClick(item);
      }
    }
  };

  useEffect(() => {
    if (!selectedSingleFile) {
      runControlAction(ControlAction.CloseFileProperties);
    }
  }, [selectedSingleFile])

  const handleFileSelectionChanged = (data: { file: BucketTreeFile; value: boolean }[]) => {
    for (let i = 0; i < data.length; i++) {
      const file = data[i].file;
      const value = data[i].value;

      setSelectedFiles((prev) => {
        const exist = prev.find((t) => t.etag === file.etag);
        if (exist && !value) {
          return [...prev.filter((t) => t.etag !== file.etag)];
        } else if (!exist && value) {
          return [...prev, file];
        }
        return [...prev];
      });
    }
  };

  const handleFolderSelectionClick = (folder: BucketTreeFolder, isChecked: boolean) => {
    setSelectedFolders(
      isChecked
        ? [...selectedFolders, folder]
        : selectedFolders.filter((item) => item.prefix !== folder.prefix)
    );
  };

  const selectedBucketObjectsCount = useMemo<number>(() => {
    return selectedFiles.length + selectedFolders.length;
  }, [selectedFiles.length, selectedFolders.length]);

  const selectAllFolders = (isChecked: boolean) => {
    if (!isChecked) {
      setSelectedFolders([]);
      return;
    }
    setSelectedFolders(
      selectedFolder ? [...selectedFolder.folders] : [...bucketTree.folders]
    );
  };
  const closeFileVersion = () => {
    fileVersionService.handelShowFileVersion(false);
  }

  return (
    <div className="bucket-page">
      <SplitPanel>
        <div className="bucket-page__sidebar">
          <BucketObjectsTreeControl
            treeCaption={bucketName}
            bucketTree={bucketTree}
            selectedFolder={selectedFolder}
            onFolderClick={handleTreeFolderClick}
            isLoading={isRequestRunning && !prefix}
          />
        </div>
        <div className="bucket-page__controls bucket-control">
          <div className="bucket-control__buttons">
            <BucketObjectsActionsControl
              onCreateFolder={() => setIsOpenCreateFolderDialog(true)}
              onDelete={() => setIsOpenDeleteModal(true)}
              onRefresh={refresh}
              onSearch={handleSearch}
              searchQuery={searchQuery}
              toggleSearch={toggleSearchOpen}
              selectedBucketObjectsCount={selectedBucketObjectsCount}
              uploadFiles={uploadFiles}
            ></BucketObjectsActionsControl>
          </div>
          <div className="bucket-control__breadcrumbs">
            <BreadcrumbsPanel
              selectedFolder={selectedFolder}
              selectedFileName={selectedSingleFile ? getFileNameByPrefix(selectedSingleFile.fullName) : ""}
              searchQuery={searchQuery}
              onFolderClick={handleBreadcrumsFolderClick}
            />
          </div>
          <div className="bucket-control__objects">
            <BucketObjectsExplorerControl
              selectedFolders={selectedFolders}
              singleSelectedFile={selectedSingleFile ? selectedSingleFile.fullName : ""}
              onFileSelectionChanged={handleFileSelectionChanged}
              dataSource={objectsDataSource}
              isLoading={isRequestRunning || isChangingDataSource}
              onFolderClick={handleFolderClick}
              onSelectSingleFile={handleSingleFileClick}
              onFileLocationClick={handleFileLocationClick}
              handleFolderSelectionClick={handleFolderSelectionClick}
              selectAllFolders={selectAllFolders}
              allSelected={allSelected}
              setAllSelected={setAllSelected}
              emptyFolderCaption={currentState.hasStateType(StateType.Search)
                ? t("search.emptySearchResult") : t("headers.empty")
              }
            />
          </div>
          <div className="bucket-control__selected-file">
            <SelectedFilePanel onFileDelete={() => setIsOpenSimpleDeleteModal(true)} />
          </div>
        </div>
      </SplitPanel>

      <FileVersionsModal
        isOpen={showFileVersions}
        onClose={closeFileVersion}
      />
      <CreateFolderDialog
        isOpen={isOpenCreateFolderDialog}
        onClose={handleCloseCreateFolderDialog}
        selectedFolder={selectedFolder ?? bucketTree}
      ></CreateFolderDialog>
      <ConfirmDeleteObjectsDialog
        isOpen={isOpenDeleteModal}
        isLoading={isLoadingDelete}
        files={selectedFiles.map((t) => t.name)}
        folders={selectedFolders.map((t) => t.name)}
        onClose={() => setIsOpenDeleteModal(false)}
        onDelete={deleteBucketObjectItems}
      />
      {selectedSingleFile?.fileInfo && (
        <ConfirmDeleteObjectsDialog
          isOpen={isOpenDeleteSimpleModal}
          isLoading={isLoadingDelete}
          files={[selectedSingleFile.fileInfo.name]}
          onClose={() => setIsOpenSimpleDeleteModal(false)}
          onDelete={deleteSimpleFile}
        />
      )}
    </div>
  );
};
