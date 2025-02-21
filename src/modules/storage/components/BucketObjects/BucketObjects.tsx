/* eslint-disable no-console */
import { FC, useState, useCallback, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router";
import { useSearchParams } from "react-router-dom";
import { SnackBar } from "@consta/uikit/SnackBar";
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
  ExplorerFileContent,
  fileVersionService,
  objectsExplorerService,
  storageService,
  UploadEvent,
  uploadFileService,
} from "@storage/services";
import {
  BreadcrumbsPanelControl as BreadcrumbsPanel,
  BucketObjectsTreeControl,
  CreateFolderDialog,
  ConfirmDeleteObjectsDialog,
  SelectedFilePanel,
} from "@storage/components";
import { SplitPanel } from "@core/layout";
import {
  getFileNameByPrefix,
  getPathNameByFilePrefix,
} from "@share/helpers/fileNames.helper";
import {
  exploreStateService,
  NavigationState,
  runControlAction,
} from "@storage/states/exploreState.service";
import { createFolderByPrefix } from "@storage/models/bucketFolderViewModel";
import { FileVersionsModal } from "@storage/components/FileVersion/FileVersionModal/FileVersionModal";
import { ControlAction, StateType } from "@storage/states/model";
import { useBucketName } from "@storage/hooks/useBucket";
import {
  SearchObjectModel,
  searchService,
} from "@storage/services/search.service";
import { useMediaQueries } from "@share/hooks/useMediaQueries";
import { useTranslation } from "react-i18next";
import { BucketObjectsActionsControl } from "../BucketObjectsActionsControl/BucketObjectsActionsControl";
import { BucketObjectsExplorerControl } from "../BucketObjectsExplorerControl/BucketObjectsExplorerControl";
import { FilterChips } from "../BucketObjectsActionsControl/components/FilterChips/FilterChips";
import "./BucketObjects.scss";

interface ISearchResults {
  files: BucketTreeFile[];
  folders: BucketTreeFolder[];
}

export const BucketObjects: FC = () => {
  const bucketName = useBucketName();
  const { t } = useTranslation();

  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const currentState = useObservable<NavigationState>(
    exploreStateService.currentState
  );
  const uploadDataEvent = useObservable<UploadEvent>(
    uploadFileService.uploadDataEvent
  );
  const searchObject = useObservable<SearchObjectModel>(
    searchService.searchObject
  );

  const initTree = (): BucketTree => {
    return {
      name: "",
      prefix: "",
      files: [],
      folders: [],
    };
  };

  const createEmptyDataSource = (): IBucketObjectsSource => {
    return {
      files: [],
      folders: [],
    };
  };

  const [bucketTree, setBucketTree] = useState<BucketTree>(initTree());
  const [selectedFolder, setSelectedFolder] = useState<BucketTreeFolder | null>(
    null
  );
  const [selectedFolders, setSelectedFolders] = useState<BucketTreeFolder[]>(
    []
  );
  const [selectedFiles, setSelectedFiles] = useState<BucketTreeFile[]>([]);
  const selectedSingleFile = useObservable<ExplorerFileContent | undefined>(
    objectsExplorerService.selectedSingleFile
  );
  const [isDeletingObjects, setIsDeletingObjects] = useState<boolean>(false);
  const [isOpenCreateFolderDialog, setIsOpenCreateFolderDialog] =
    useState(false);
  const [isOpenDeleteObjectsDialog, setIsOpenDeleteObjectsDialog] =
    useState<boolean>(false);
  const [isOpenDeleteSingleFileDialog, setIsOpenDeleteSingleFileDialog] =
    useState<boolean>(false);
  const [allSelected, setAllSelected] = useState<boolean>(false);
  const [searchResults, setSearchResults] = useState<ISearchResults>({
    files: [],
    folders: [],
  });
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("search") || ""
  );
  const [isChangingDataSource, setIsChangingDataSource] =
    useState<boolean>(false);
  const [isRequestRunning, setIsRequestRunning] = useState<boolean>(false);
  const showFileVersions = useObservable<boolean>(
    fileVersionService.showFileVersion
  );
  const [prefix, setPrefix] = useState<string>(selectedFolder?.prefix ?? "");

  const [isRootInit, setRootInit] = useState<boolean>(false);

  useEffect(() => {
    const newPrefix = selectedFolder?.prefix ?? "";
    if (newPrefix === prefix) {
      return;
    }

    setPrefix(newPrefix);
  }, [selectedFolder]);

  useEffect(() => {
    (async () => {
      await loadBucketObjects(bucketName, "");
      setRootInit(true);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      if (isRootInit) {
        const queryPrefix = new URLSearchParams(location.search).get("prefix");
        if (!queryPrefix || queryPrefix === prefix) {
          return;
        }
        handleAnyFolderSelection(queryPrefix);
      }
    })();
  }, [isRootInit]);

  const toggleSearchOpen = () => {
    setSearchQuery("");
    clearSearchResult();
    if (currentState.hasStateType(StateType.Search)) {
      runControlAction(ControlAction.CloseSearch);
    }
  };

  const clearSearchResult = () => {
    setSearchResults(createEmptyDataSource);
  };

  const objectsDataSource = currentState.hasStateType(StateType.Search)
    ? { ...searchResults }
    : selectedFolder
      ? selectedFolder
      : bucketTree;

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
          selectedFolder.folders = [
            ...mergeFolders(selectedFolder.folders, folders),
          ];
          selectedFolder.files = [...files];
          return { ...prev };
        });
      }
    },
    [selectedFolder]
  );

  const loadBucketObjects = useCallback(
    async (
      bucketId: string,
      prefix: string,
      checkExitRequest: boolean = false
    ) => {
      if (isRequestRunning && checkExitRequest) {
        return;
      }

      try {
        setIsRequestRunning(true);
        const objects = await bucketObjectsLoaderService.listObjects2(
          bucketId,
          prefix
        );
        const folders = objects.folders.map((t) =>
          createBucketTreeFolder(t as BucketFolderModel)
        );
        const files = objects.files.map((t) =>
          createBucketTreeFile(t as BucketFileModel)
        );
        updateTreeWithObjects(folders, files);
      } catch (err) {
        console.error("Error in list objects", err);
      } finally {
        setIsRequestRunning(false);
      }
    },
    [updateTreeWithObjects]
  );

  const handleSearch = async (searchObject: SearchObjectModel) => {
    try {
      runControlAction(ControlAction.RunSearch);
      setIsRequestRunning(true);
      clearSearchResult();
      setSearchQuery(searchObject.searchString ?? "");
      searchService.setSearchObject(searchObject);
      const searchResults = await storageService.searchObjects(
        bucketName,
        searchObject
      );
      const files: BucketTreeFile[] =
        searchResults.files.map(createBucketTreeFile);
      const folders: BucketTreeFolder[] = searchResults.folders.map(
        createBucketTreeFolder
      );
      setSearchResults({ files, folders });
      setSearchParams({ search: searchObject.searchString });
    } catch (error) {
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
  };

  useEffect(() => {
    onDataSourceChanged();
  }, [prefix]);

  useEffect(() => {
    (async () => {
      if (isRootInit) {
        await loadBucketObjects(bucketName, prefix);
      }
    })();
  }, [bucketName, prefix]);

  useEffect(() => {
    const query = searchParams.get("search") || "";
    setSearchQuery(query);

    if (query) {
      handleSearch(searchObject.update({ searchString: query }));
    } else {
      clearSearchResult();
    }
  }, [searchParams]);

  const refresh = async () => {
    await loadBucketObjects(bucketName, prefix, true);
  };

  const handleAnyFolderSelection = async (folderPrefix: string) => {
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
          folders: [],
        };
      }
      setIsChangingDataSource(true);
      setSelectedFolder(treeFolder);
    } else {
      await loadBucketObjects(bucketName, prefix);
    }
  };

  const handleBreadcrumsFolderClick = async (folderPrefix: string) => {
    handleAnyFolderSelection(folderPrefix);
  };

  const handleTreeFolderClick = async (folder: BucketTreeFolder | null) => {
    const prefix = folder?.prefix ?? "";
    const selectedPrefix = selectedFolder?.prefix ?? "";

    const reload = !folder && !selectedPrefix;
    const folderIsChanged = prefix !== selectedPrefix;

    if (!folderIsChanged && !reload) {
      return;
    }

    runControlAction(ControlAction.FolderClick);
    clearSearchResult();
    setIsChangingDataSource(folderIsChanged);

    if (folderIsChanged) {
      setSelectedFolder(folder);
    } else if (reload) {
      await loadBucketObjects(bucketName, prefix);
    }
  };

  useEffect(() => {
    actualizeQueryString(prefix);
  }, [prefix]);

  const actualizeQueryString = (prefix: string) => {
    if (!isRootInit) {
      return;
    }

    if (prefix) {
      navigate(`?prefix=${prefix}`);
    } else {
      navigate("?");
    }
  };

  const handleSingleFileClick = (fileFullName: string) => {
    runControlAction(ControlAction.SelectFile);
    objectsExplorerService.selectSingleFile(bucketName, fileFullName);
  };

  //ToDo: пока сомнительно такая реализация. Объект не "из дерева". Хотя при поиске он тоже не "из дерева"
  // Возможно такая папка есть в дерево и уже с файлами. Можно на нее перевести ВЫбор
  const handleFileLocationClick = (folderPrefix: string) => {
    const folder = createFolderByPrefix(folderPrefix);
    const treeFolder: BucketTreeFolder | null = folderPrefix
      ? {
          files: [],
          folders: [],
          name: folder.name,
          prefix: folder.prefix,
        }
      : null;
    handleTreeFolderClick(treeFolder);
  };

  useEffect(() => {
    if (
      !currentState.hasStateType(StateType.FileView) ||
      currentState.stateType === StateType.Search
    ) {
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
      uploadFileService.uploadFiles(
        bucketName,
        prefix,
        files,
        fileUploaded,
        () => {}
      );
    }
  };

  const fileUploaded = (file: BucketTreeFile) => {
    if (!file) {
      return;
    }

    setSelectedFolder((prev: BucketTreeFolder | null) => {
      const prefix = getPathNameByFilePrefix(file.prefix);
      if (!prev || prev.prefix !== prefix) {
        return prev;
      }
      const result = {
        ...prev,
        files: [...prev.files.filter((t) => t.prefix !== file.prefix), file],
      };
      return result;
    });
    setBucketTree((prev: BucketTree) => {
      const folder = findTreeFolder(bucketTree, prefix);
      if (folder) {
        folder.files = [...folder.files, file];
      }
      return { ...prev };
    });
  };

  useEffect(() => {
    if (uploadDataEvent.file) {
      fileUploaded(uploadDataEvent.file);
    }
  }, [uploadDataEvent]);

  const clearObjectsSelection = () => {
    setSelectedFiles([]);
    setSelectedFolders([]);
    setAllSelected(false);
  };

  const getSelectedObjectsPrefixes = () => {
    return [
      ...selectedFiles.map((t) => `${selectedFolder?.prefix ?? ""}${t.name}`),
      ...selectedFolders.map((t) => t.prefix),
    ];
  };

  const runDeleteObjects = async () => {
    const prefixes = getSelectedObjectsPrefixes();
    if (!prefixes || !prefixes.length) {
      return;
    }

    let success = true;
    try {
      setIsDeletingObjects(true);
      await storageService.removeObjects(bucketName, prefixes);
    } catch (e) {
      console.log(e);
      processError("Ошибка удаления объектов");
      success = false;
    } finally {
      //
    }
    setIsDeletingObjects(false);
    setIsOpenDeleteObjectsDialog(false);

    if (success) {
      await refresh();
      clearObjectsSelection();
    }
  };

  const runDeleteSelectedFile = async () => {
    if (!selectedSingleFile) {
      return;
    }

    const prefixes = [selectedSingleFile.fullName];

    let success = true;
    try {
      setIsDeletingObjects(true);
      await storageService.removeObjects(bucketName, prefixes);
      runControlAction(ControlAction.FileDeleted);
    } catch {
      processError("Ошибка удаления объектов");
      success = false;
    } finally {
      //
    }
    setIsDeletingObjects(false);
    setIsOpenDeleteSingleFileDialog(false);

    if (success) {
      if (currentState.hasStateType(StateType.Search)) {
        const searchObject: SearchObjectModel = new SearchObjectModel({
          searchString: searchQuery,
        });
        handleSearch(searchObject);
      } else {
        await refresh();
      }
      clearObjectsSelection();
    }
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
        const createdFolder = {
          name: name,
          prefix: folderPrefix,
          folders: [],
          files: [],
        };
        updateTreeWithObjects(
          [...parentFolder.folders, createdFolder],
          [...parentFolder.files]
        );
        handleTreeFolderClick(createdFolder);
      }
    }
  };

  useEffect(() => {
    if (!selectedSingleFile) {
      runControlAction(ControlAction.CloseFileProperties);
    }
  }, [selectedSingleFile]);

  const handleFileSelectionChanged = (
    data: { file: BucketTreeFile; value: boolean }[]
  ) => {
    for (let i = 0; i < data.length; i++) {
      const file = data[i].file;
      const value = data[i].value;

      setSelectedFiles((prev) => {
        const exist = prev.find((t) => t.prefix === file.prefix);
        if (exist && !value) {
          return [...prev.filter((t) => t.prefix !== file.prefix)];
        } else if (!exist && value) {
          return [...prev, file];
        }
        return [...prev];
      });
    }
  };

  const handleFolderSelectionClick = (
    folder: BucketTreeFolder,
    isChecked: boolean
  ) => {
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
  };

  const [lastErrorMessage, setLastErrorMessage] = useState<{
    key: string;
    message: string;
    status: string;
  } | null>(null);

  const processError = (message: string) => {
    setLastErrorMessage({ key: "0", message: message, status: "alert" });
  };

  const onClearError = () => {
    setLastErrorMessage(null);
  };

  const { isMobile } = useMediaQueries();
  const [isOpenTree, setIsOpenTree] = useState<boolean>(false);


  return (
    <div className="bucket-page">
      {!isMobile ? (
        <SplitPanel>
          <div className="bucket-page__sidebar">
            <BucketObjectsTreeControl
              treeCaption={bucketName}
              bucketTree={bucketTree}
              selectedFolder={selectedFolder}
              onFolderClick={handleTreeFolderClick}
            />
          </div>
          <div className="bucket-page__controls bucket-control">
            <div className="bucket-control__buttons">
              <BucketObjectsActionsControl
                onCreateFolder={() => setIsOpenCreateFolderDialog(true)}
                onDelete={() => setIsOpenDeleteObjectsDialog(true)}
                onRefresh={refresh}
                onSearch={handleSearch}
                toggleSearch={toggleSearchOpen}
                selectedBucketObjectsCount={selectedBucketObjectsCount}
                uploadFiles={uploadFiles}
              ></BucketObjectsActionsControl>
            </div>
            <div className="bucket-control__breadcrumbs">
              <BreadcrumbsPanel
                selectedFolder={selectedFolder}
                selectedFileName={
                  selectedSingleFile
                    ? getFileNameByPrefix(selectedSingleFile.fullName)
                    : ""
                }
                searchQuery={searchQuery}
                onFolderClick={handleBreadcrumsFolderClick}
              />
            </div>
            {searchObject.isSearchFilters() && (
              <FilterChips onSearch={handleSearch} />
            )}
            <div className="bucket-control__objects">
              <BucketObjectsExplorerControl
                selectedFolders={selectedFolders}
                singleSelectedFile={
                  selectedSingleFile ? selectedSingleFile.fullName : ""
                }
                onFileSelectionChanged={handleFileSelectionChanged}
                dataSource={objectsDataSource}
                isLoading={isRequestRunning || isChangingDataSource}
                onFolderClick={handleTreeFolderClick}
                onSelectSingleFile={handleSingleFileClick}
                onFileLocationClick={handleFileLocationClick}
                handleFolderSelectionClick={handleFolderSelectionClick}
                selectAllFolders={selectAllFolders}
                allSelected={allSelected}
                setAllSelected={(value) => setAllSelected(value)}
                emptyFolderCaption={
                  currentState.hasStateType(StateType.Search)
                    ? t("search.emptySearchResult")
                    : t("headers.empty")
                }
              />
            </div>
            <div className="bucket-control__selected-file">
              <SelectedFilePanel
                onFileDelete={() => setIsOpenDeleteSingleFileDialog(true)}
              />
            </div>
          </div>
        </SplitPanel>
      ) : (
        <div className="mobile-bucket-objects">
          <button
            onClick={() => setIsOpenTree(!isOpenTree)}
            style={{ background: "#eee", padding: "10px", width: "100%" }}
          >
            Дерево
          </button>
          {isOpenTree && (
            <div className="mobile-bucket-objects__tree">
              <BucketObjectsTreeControl
                treeCaption={bucketName}
                bucketTree={bucketTree}
                selectedFolder={selectedFolder}
                onFolderClick={handleTreeFolderClick}
              />
            </div>
          )}
          <div className="mobile-bucket-objects__list">
            <div className="bucket-page__controls bucket-control">
              <div className="bucket-control__buttons">
                <BucketObjectsActionsControl
                  onCreateFolder={() => setIsOpenCreateFolderDialog(true)}
                  onDelete={() => setIsOpenDeleteObjectsDialog(true)}
                  onRefresh={refresh}
                  onSearch={handleSearch}
                  toggleSearch={toggleSearchOpen}
                  selectedBucketObjectsCount={selectedBucketObjectsCount}
                  uploadFiles={uploadFiles}
                ></BucketObjectsActionsControl>
              </div>
              <div className="bucket-control__breadcrumbs">
                <BreadcrumbsPanel
                  selectedFolder={selectedFolder}
                  selectedFileName={
                    selectedSingleFile
                      ? getFileNameByPrefix(selectedSingleFile.fullName)
                      : ""
                  }
                  searchQuery={searchQuery}
                  onFolderClick={handleBreadcrumsFolderClick}
                />
              </div>
              {searchObject.isSearchFilters() && (
                <FilterChips onSearch={handleSearch} />
              )}
              <div className="bucket-control__objects">
                <BucketObjectsExplorerControl
                  selectedFolders={selectedFolders}
                  singleSelectedFile={
                    selectedSingleFile ? selectedSingleFile.fullName : ""
                  }
                  onFileSelectionChanged={handleFileSelectionChanged}
                  dataSource={objectsDataSource}
                  isLoading={isRequestRunning || isChangingDataSource}
                  onFolderClick={handleTreeFolderClick}
                  onSelectSingleFile={handleSingleFileClick}
                  onFileLocationClick={handleFileLocationClick}
                  handleFolderSelectionClick={handleFolderSelectionClick}
                  selectAllFolders={selectAllFolders}
                  allSelected={allSelected}
                  setAllSelected={(value) => setAllSelected(value)}
                  emptyFolderCaption={
                    currentState.hasStateType(StateType.Search)
                      ? t("search.emptySearchResult")
                      : t("headers.empty")
                  }
                />
              </div>
              <div className="bucket-control__selected-file">
                <SelectedFilePanel
                  onFileDelete={() => setIsOpenDeleteSingleFileDialog(true)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <FileVersionsModal isOpen={showFileVersions} onClose={closeFileVersion} />
      <CreateFolderDialog
        isOpen={isOpenCreateFolderDialog}
        onClose={handleCloseCreateFolderDialog}
        selectedFolder={selectedFolder ?? bucketTree}
      ></CreateFolderDialog>
      {isOpenDeleteObjectsDialog && (
        <ConfirmDeleteObjectsDialog
          isOpen={isOpenDeleteObjectsDialog}
          isRequestRunning={isDeletingObjects}
          files={selectedFiles.map((t) => t.name)}
          folders={selectedFolders.map((t) => t.name)}
          onClose={() =>
            !isDeletingObjects ? setIsOpenDeleteObjectsDialog(false) : null
          }
          onDelete={() => runDeleteObjects()}
        />
      )}
      {selectedSingleFile?.fileInfo && isOpenDeleteSingleFileDialog && (
        <ConfirmDeleteObjectsDialog
          isOpen={isOpenDeleteSingleFileDialog}
          isRequestRunning={isDeletingObjects}
          files={[selectedSingleFile.fileInfo.name]}
          onClose={() =>
            !isDeletingObjects ? setIsOpenDeleteSingleFileDialog(false) : null
          }
          onDelete={() => runDeleteSelectedFile()}
        />
      )}
      <div
        style={{
          display: "block",
          position: "absolute",
          right: "8px",
          top: "8px",
          zIndex: "100",
          minWidth: "400px",
        }}
      >
        {lastErrorMessage && (
          <SnackBar
            items={[lastErrorMessage]}
            progressView="spinText"
            onItemClose={() => {
              onClearError();
            }}
          />
        )}
      </div>
    </div>
  );
};
