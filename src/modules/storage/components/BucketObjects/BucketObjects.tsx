import { IconTrash } from "@consta/icons/IconTrash";
import { FC, useState, useRef, useCallback, useEffect, useMemo } from "react";
import "./BucketObjects.scss";
import { useLocation, useParams } from "react-router";
import {
  BucketFileModel,
  BucketFolderModel,
  BucketTree,
  BucketTreeFile,
  BucketTreeFolder,
  createBucketTreeFile,
  createBucketTreeFolder,
  mergeFolders,
} from "@modules/models";
import { useObservable } from "@share/hooks";
import {
  bucketObjectsLoaderService,
  ExplorerFileContent,
  objectsExplorerService,
  storageService,
  uploadFileService,
  fileVersionService
} from "@modules/services";
import {
  BucketObjectsControl,
  BucketObjectsTreeControl,
  CreateFolderDialog,
  DeleteModal,
  FilesUploadButton, FileVersion,
  FoldersBreadcrumbsControl,
  SearchPanel,
  SelectedFilePanel,
  SettingsMenu,
  SplitPane,
} from "@modules/components";
import { UIButton } from "@UIKit";
import { getFileNameByPrefix } from "@share/helpers";
import { IconUpload } from "@consta/icons/IconUpload";
import { IconAdd } from "@consta/icons/IconAdd";
import { IconRevert } from "@consta/icons/IconRevert";
import { debounce } from "@modules/helper";
import { useTranslation } from "react-i18next";
import { IconBackward } from "@consta/icons/IconBackward";

export type IBucketObjectsProps = object;

interface ISearchResults {
  isActive: boolean;
  results: BucketTreeFile[];
}

export const BucketObjects: FC<IBucketObjectsProps> = () => {
  const { bucketId = "" } = useParams();
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const initTree = (): BucketTree => {
    return {
      prefix: "",
      name: "",
      files: [],
      folders: [],
    };
  };

  const [bucketTree, setBucketTree] = useState<BucketTree>(initTree());
  const [prefix, setPrefix] = useState<string>("");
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
  const showFileVersion = useObservable<boolean>(
    fileVersionService.showFileVersion
  );

  const loading = useRef<boolean>(false);
  const [isLoadingDelete, setIsLoadingDelete] = useState<boolean>(false);
  const [isLoadingRefresh, setIsLoadingRefresh] = useState<boolean>(false);

  const [isOpenCreateFolderDialog, setIsOpenCreateFolderDialog] =
    useState(false);
  const [isOpenDeleteModal, setIsOpenDeleteModal] = useState<boolean>(false);
  const [isOpenDeleteSimpleModal, setIsOpenSimpleDeleteModal] =
    useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [allSelected, setAllSelected] = useState<boolean>(false);

  const [searchResults, setSearchResults] = useState<ISearchResults>({
    isActive: false,
    results: [],
  });
  const [searchQuery, setSearchQuery] = useState("");

  const toggleSearchOpen = () => {
    setSearchResults({ isActive: false, results: [] });
    setSearchQuery("");
    setIsSearchOpen(!isSearchOpen);
  };

  const getSelectedFolder = searchResults.isActive
    ? {
        name: "",
        prefix: "",
        files: searchResults.results,
        folders: [],
      }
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
    async (bucketId: string, prefix: string) => {
      try {
        if (loading.current) {
          return;
        }
        loading.current = true;
        const objects = await bucketObjectsLoaderService.listObjects2(
          bucketId,
          prefix,
          false,
          ""
        );
        const folders = objects.folders.map((t) =>
          createBucketTreeFolder(t as BucketFolderModel)
        );
        const files = objects.files.map((t) =>
          createBucketTreeFile(t as BucketFileModel)
        );
        updateTreeWithObjects(folders, files);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error("Error in list objects", err);
      } finally {
        loading.current = false;
      }
    },
    [updateTreeWithObjects]
  );

  const getBucketInnerPath = useCallback(
    (bucketId: string): string[] => {
      const pathname = location.pathname;
      const searchBucketString = `/${bucketId}/`;
      const index = pathname.indexOf(`${searchBucketString}`);
      const path =
        index > -1
          ? pathname.substring(
              index + searchBucketString.length,
              pathname.length
            )
          : "";
      return path ? path.split("/") : [];
    },
    [location]
  );

  useEffect(() => {
    if (bucketId) {
      loadBucketObjects(bucketId, prefix);
    }
  }, [bucketId, prefix, getBucketInnerPath, loadBucketObjects]);

  const refresh = async () => {
    setIsLoadingRefresh(true);
    await loadBucketObjects(bucketId, prefix);
    setIsLoadingRefresh(false);
  };

  const debouncedRefresh = useCallback(
    debounce(() => {
      refresh();
    }, 5000),
    [refresh]
  );

  const handleFolderClick = (folder: BucketTreeFolder | null) => {
    setSelectedFolder(folder);
    setPrefix(folder?.prefix ?? "");
    setSelectedFolders([]);
    setIsSearchOpen(false);
    setSearchResults({ isActive: false, results: [] });
  };

  const handleSingleFileClick = (fileFullName: string) => {
    objectsExplorerService.selectSingleFile(bucketId, fileFullName);
  };

  const handleSearch = async (searchString: string) => {
    try {
      const searchResults = await storageService.searchObjects(
        bucketId,
        searchString
      );
      const files: BucketTreeFile[] =
        searchResults.files.map(createBucketTreeFile);
      setSearchResults({ isActive: true, results: files });
      setSearchQuery(searchString);

      setIsSearchOpen(true);
    } catch (error) {
      console.error("Search failed:", error);
    }
  };

  const uploadRef = useRef<HTMLInputElement | null>(null);

  const uploadFile = () => {
    if (uploadRef.current) {
      uploadRef.current.click();
    }
  };

  const uploadFiles = () => {
    setAllSelected(false);
    setSelectedFiles([]);
    setSelectedFolders([]);

    if (uploadRef.current) {
      const selectedFiles = uploadRef.current.files ?? [];

      const files: File[] = [];
      for (let i = 0; i < selectedFiles.length; i++) {
        files.push(selectedFiles[i]);
      }

      if (!files.length) {
        return;
      }

      uploadFileService.setUploadingPanelState(true);

      uploadFileService.uploadFiles(
        bucketId,
        selectedFolder?.prefix ?? "",
        files,
        debouncedRefresh,
        () => {}
      );
    }
  };

  const deleteBucketObjectItems = async () => {
    const itemsToDelete: string[] = [
      ...selectedFiles.map((t) => `${selectedFolder?.prefix ?? ""}${t.name}`),
      ...selectedFolders.map((t) => `${t.prefix}`),
    ];
    setIsLoadingDelete(true);
    await storageService.removeObjects(bucketId, itemsToDelete);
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
    await storageService.removeObjects(bucketId, [selectedSingleFile.fullName]);
    if (searchResults.isActive) {
      handleSearch(searchQuery);
      objectsExplorerService.clearSingleFileSelection();
    } else {
      await refresh();
    }
    // TODO selectedFiles влияет на колличество в кнопке удалить но не влияет на чекбоксы.
    // const selectedFilesAfterSingleFileDelete = selectedFiles.filter(t => t.prefix !== selectedSingleFile.fullName)
    // setSelectedFiles(selectedFilesAfterSingleFileDelete);
    setSelectedFiles([]);
    setSelectedFolders([]);
    setIsLoadingDelete(false);
    setIsOpenSimpleDeleteModal(false);
    setAllSelected(false);
  };

  const handleCloseCreateFolderDialog = (name: string) => {
    setIsOpenCreateFolderDialog(false);
    if (name) {
      const parentFolder = selectedFolder ? selectedFolder : bucketTree;
      const item = {
        name: name,
        prefix: `${parentFolder.prefix}${name}/`,
        folders: [],
        files: [],
      };
      updateTreeWithObjects(
        [...parentFolder.folders, item],
        [...parentFolder.files]
      );
    }
  };

  useEffect(() => {
    setSelectedFiles([]);
    objectsExplorerService.clearSingleFileSelection();
  }, [selectedFolder]);

  useEffect(() => {
    if (
      selectedSingleFile &&
      !getSelectedFolder.files.find(
        (t) => t.prefix === selectedSingleFile?.fullName
      )
    ) {
      objectsExplorerService.clearSingleFileSelection();
    }
  }, [bucketTree, selectedFolder, selectedSingleFile]);

  const handleFileSelectionChanged = (
    data: { file: BucketTreeFile; value: boolean }[]
  ) => {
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

  const getParentFolder = (): string => {
    return selectedFolder ? selectedFolder.prefix : t("texts.rootFolder");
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
  const handleShowVersions = (state: boolean) => {
    fileVersionService.handelShowFileVersion(state)
  }

  return (
    <div className="bucket-page">
      <SplitPane>
        <div className="bucket-page__sidebar">
          <BucketObjectsTreeControl
            treeCaption={bucketId ?? ""}
            bucketTree={bucketTree}
            selectedFolder={selectedFolder}
            onFolderClick={handleFolderClick}
            isLoadingBucketObjectsTree={loading.current && !prefix}
          />
        </div>
        <div className="bucket-page__controls bucket-control">
          <div className="bucket-control__buttons">
            {!isSearchOpen && (
              <div className="bucket-control__items">
                {showFileVersion &&
                  <UIButton
                    label={t("buttons.back")}
                    iconLeft={IconBackward}
                    onClick={() => handleShowVersions(false)}
                    customVariant="gray"
                  />
                }
                <UIButton
                  label={`${t("buttons.delete")} ${selectedBucketObjectsCount ? ` (${selectedBucketObjectsCount})` : ""}`}
                  iconLeft={IconTrash}
                  onClick={() => setIsOpenDeleteModal(true)}
                  disabled={!selectedBucketObjectsCount}
                  customVariant="gray"
                />
                <UIButton
                  label={t("buttons.update")}
                  iconLeft={IconRevert}
                  onClick={() => refresh()}
                  disabled={isSearchOpen}
                  view="ghost"
                  customVariant="gray"
                  loading={isLoadingRefresh}
                />
                {!showFileVersion &&
                  <>
                    <UIButton
                      label={t("buttons.createFolder")}
                      iconLeft={IconAdd}
                      onClick={() => setIsOpenCreateFolderDialog(true)}
                      disabled={isSearchOpen}
                      view="ghost"
                      customVariant="gray"
                    />
                    <UIButton
                      label={t("buttons.uploadFile")}
                      iconLeft={IconUpload}
                      onClick={() => uploadFile()}
                      disabled={isSearchOpen}
                      customVariant="green"
                      view="primary"
                    />
                  </>
                }
                <input
                  hidden
                  type="file"
                  multiple
                  ref={uploadRef}
                  onChange={uploadFiles}
                />
                <FilesUploadButton />
              </div>
            )}
            <div className="bucket-control__items mod-flex-grow">
              <SearchPanel
                showSearch={isSearchOpen}
                searchToggle={toggleSearchOpen}
                onSearch={handleSearch}
                searchText={searchQuery}
                setSearchText={setSearchQuery}
              />
              <SettingsMenu />
            </div>
          </div>
          <div className="bucket-control__breadcrumbs">
            <FoldersBreadcrumbsControl
              bucketTree={bucketTree}
              selectedFolder={selectedFolder}
              selectedFileName={
                selectedSingleFile
                  ? getFileNameByPrefix(selectedSingleFile.fullName)
                  : ""
              }
              searchQuery={searchResults.isActive ? searchQuery : ""}
              onFolderClick={handleFolderClick}
            />
          </div>
          <div className="bucket-control__objects">
            {!showFileVersion ?
              <BucketObjectsControl
                bucketName={bucketId}
                selectedFolders={selectedFolders}
                singleSelectedFile={
                  selectedSingleFile ? selectedSingleFile.fullName : ""
                }
                onFileSelectionChanged={handleFileSelectionChanged}
                folder={getSelectedFolder}
                isLoadingBucketObjects={loading.current}
                onFolderClick={handleFolderClick}
                onSelectSingleFile={handleSingleFileClick}
                handleFolderSelectionClick={handleFolderSelectionClick}
                selectAllFolders={selectAllFolders}
                allSelected={allSelected}
                setAllSelected={setAllSelected}
              />
              :
              <FileVersion/>
            }
          </div>
          <div className="bucket-control__selected-file">
            <SelectedFilePanel
              setIsOpenDeleteModal={setIsOpenSimpleDeleteModal}
              folder={getSelectedFolder}
            />
          </div>
        </div>
      </SplitPane>

      <CreateFolderDialog
        isOpen={isOpenCreateFolderDialog}
        parent={getParentFolder()}
        onClose={handleCloseCreateFolderDialog}
      ></CreateFolderDialog>
      <DeleteModal
        isOpen={isOpenDeleteModal}
        isLoading={isLoadingDelete}
        files={selectedFiles.map((t) => t.name)}
        folders={selectedFolders.map((t) => t.name)}
        onClose={() => setIsOpenDeleteModal(false)}
        onDelete={deleteBucketObjectItems}
      />
      {selectedSingleFile?.fileInfo && (
        <DeleteModal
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
