/* eslint-disable no-console */
import { FC, useState, useCallback, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { SnackBar } from "@consta/uikit/SnackBar";
import { useObservable } from "@share/hooks";
import {
  ExplorerFileContent,
  objectsExplorerService,
  storageService,
  uploadFileService
} from "@storage/services";
import {
  BucketObjectsTreeControl,
  SelectedFilePanel
} from "@storage/components";
import { SplitPanel } from "@core/layout";
import {
  getFileNameByPrefix
} from "@share/helpers/fileNames.helper";
import {
  exploreStateService,
  NavigationState,
  runControlAction
} from "@storage/states/exploreState.service";
import { globalService } from "@share/services/globalService";
import { FileVersionsModal } from "@storage/components/FileVersion/FileVersionModal/FileVersionModal";
import { ControlAction, StateType } from "@storage/states/model";
import { useBucketName } from "@storage/hooks/useBucket";
import { SearchObjectModel, searchService } from "@storage/services/search.service";
import { StorageDialogService } from "@storage/services/dialogs/storageDialogs.service";
import { useTranslation } from "react-i18next";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import {
  deleteBucketObjects,
  loadBucketObjects as loadBucketObjectsAction,
  loadHierachy,
  moveBucketFolder,
  openFolder,
  removeBucketObjects,
  searchBucketObjects
} from "@storage/slices/bucketObjects/bucketObjects-action";
import { BucketFile, BucketFolder, findFolderByPrefix, getCurrentFolder, getSelectedFiles, getSelectedFolders } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { PolicyDialogService } from "../../../policy/services/dialogs/policyDialogs.service";
import { BucketObjectsActionsControl } from "../BucketObjectsActionsControl/BucketObjectsActionsControl";
import { BucketObjectsExplorerControl } from "../BucketObjectsExplorerControl/BucketObjectsExplorerControl";
import { NavigationControl } from "../NavigationControl/NavigationControl";
import { SmallHeaderLogo } from "../Layout/SmallHeaderLogo";
import "./BucketObjects.scss";

export const BucketObjects: FC = () => {
  const bucketName = useBucketName();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    isRootInit,
    selected,
    search,
    bucketTree
  } = useAppSelector(state => state.bucketObjects);
  const selectedFiles: BucketFile[] = useAppSelector(getSelectedFiles);
  const selectedFolders: BucketFolder[] = useAppSelector(getSelectedFolders);
  const selectedFolder: BucketFolder | null = useAppSelector(getCurrentFolder);

  const prefix = searchParams.get("prefix") ?? "";
  const searchString = searchParams.get("search") ?? undefined;

  /* Загрузка корневой директории */
  useEffect(() => {
    if (!isRootInit) {
      dispatch(loadBucketObjectsAction({
        storageService,
        bucketId: bucketName,
      }));
    }
  }, [isRootInit, bucketName, dispatch]);

  /* Загрузка иерархии */
  useEffect(() => {
    if (!prefix.length) return;
    
    const currentFolder = findFolderByPrefix(bucketTree, prefix);
    if (currentFolder) return;

    dispatch(loadHierachy({
      storageService,
      bucketId: bucketName,
      prefix: prefix,
    }));
  }, [prefix, dispatch, bucketName, bucketTree]);

  /* Загрузка текущей директории */
  useEffect(() => {
    dispatch(openFolder(prefix));
    dispatch(loadBucketObjectsAction({
      storageService,
      bucketId: bucketName,
      prefix: prefix,
    }));
  }, [prefix, dispatch, bucketName]);

  const currentState = useObservable<NavigationState>(exploreStateService.currentState);
  const searchObject = useObservable<SearchObjectModel>(searchService.searchObject);
  const showFileVersions = useObservable<boolean>(objectsExplorerService.showFileVersion);
  const selectedSingleFile = useObservable<ExplorerFileContent | undefined>(objectsExplorerService.selectedSingleFile);

  const isRootInitRef = useRef<boolean>(false);
  const [isRequestRunning] = useState<boolean>(false);

  const viewFileVersion = currentState.stateType === StateType.FileView && currentState.hasStateParam("FileVerisons");

  /* Конструктор */
  useEffect(() => {
    return () => {
      exploreStateService.clear();
      globalService.clear();
    };
  }, []);

  const handleSearch = () => {
    dispatch(searchBucketObjects({
      bucketName,
      search: {
        ...search.params,
        searchString: searchString,
      },
      storageService,
    }));
  };

  useEffect(() => {
    if (!isRootInitRef.current) {
      return;
    }
    const searchQuery = searchParams.get("search") || "";
    if (searchQuery === searchObject.searchString) {
      return;
    }

    setSearchParams({ search: searchObject.searchString });
  }, [searchObject.searchString, searchParams, setSearchParams]);

  const refresh = async () => {
    if (viewFileVersion) {
      await objectsExplorerService.refreshFileVersion();
    } else {
      if (isRequestRunning) {
        return;
      }
      // await loadBucketObjects(prefix);
    }
  };

  const actualizeQueryString = useCallback((prefix: string) => {
    if (prefix) {
      navigate(`?prefix=${prefix}`);
    } else {
      navigate("?");
    }
  }, [navigate]);

  useEffect(() => {
    if (isRootInit) {
      actualizeQueryString(prefix);
    }
  }, [prefix, actualizeQueryString, isRootInit]);

  const handleSingleFileClick = (fileFullName: string) => {
    runControlAction(ControlAction.SelectFile);
    objectsExplorerService.selectSingleFile(bucketName, fileFullName);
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
      exploreStateService.bucketIsVersioning.get() ?? false
    );
  };

  const runDeleteObjects = async () => {
    const prefixes = selected.map((item) => item.prefix);
    dispatch(deleteBucketObjects({
      bucketName,
      storageService,
      selectedPrefixes: prefixes
    }));
  };

  const runDeleteSelectedFile = async () => {
    if (!selectedSingleFile) {
      return;
    }

    const prefixes = [selectedSingleFile.fullName];

    let success = true;
    try {
      await storageService.removeObjects(bucketName, prefixes);
      runControlAction(ControlAction.FileDeleted);
    } catch {
      processError("Ошибка удаления объектов");
      success = false;
    } finally {
      //
    }

    if (success) {
      if (currentState.hasStateType(StateType.Search)) {
        handleSearch();
      } else {
        await refresh();
      }
      dispatch(removeBucketObjects(prefixes));
    }
  };

  useEffect(() => {
    if (!selectedSingleFile) {
      runControlAction(ControlAction.CloseFileProperties);
    }
  }, [selectedSingleFile]);

  const closeFileVersion = () => {
    objectsExplorerService.handelShowFileVersion(false);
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

  const [isShowMd, setIsShowMd] = useState<boolean>(false);

  const toggleShowMd = (state: boolean) => {
    setIsShowMd(state);
  };

  const showDeleteObjectsDialog = () => {
    StorageDialogService.showConfirmDeleteObjectsDialog(
      runDeleteObjects,
      selectedFiles.map((t) => t.name),
      selectedFolders.map((t) => t.name),
    );
  };

  const showDeleteSingleFileDialog = () => {
    if (selectedSingleFile?.fileInfo) {
      StorageDialogService.showConfirmDeleteObjectsDialog(
        runDeleteSelectedFile,
        [selectedSingleFile.fileInfo.name],
      );
    }
  };

  const showMoveFolderDialog = async () => {
    const moveFolder = selectedFolder?.prefix ?? "";

    if (moveFolder) {
      const result = await StorageDialogService.showMoveFolderDialog(bucketName, moveFolder);
      if (!result.isCompleted && result.resultFolderName) {
        setLastErrorMessage({
          key: `${Date()}createFolder`,
          message: "Ошибка перемещения папки",
          status: "alert",
        });
      }
      if (result.isCompleted) {
        dispatch(moveBucketFolder({
          from: moveFolder,
          to: result.resultFolderName,
        }));
        navigate(`?prefix=${result.resultFolderName}`);
      }
    }
  };

  const showCreateFolderDialog = async () => {
    const result = await StorageDialogService.showCreateFolderDialog(
      selectedFolder ?? bucketTree,
      bucketName,
      () => { }
    );

    if (!result) return;

    if (result.isError) {
      setLastErrorMessage({
        key: `${result.folderName}createFolder`,
        message: t("texts.createFolderError", {
          folderName: result.folderName,
        }),
        status: "alert",
      });
    } else {
      navigate(`?prefix=${result.folderPrefix}`);
    }
  };

  const showAccessRightsDialog = async () => {
    await PolicyDialogService.showAccessRightsDialog(
      bucketTree.id,
      bucketName,
      selectedFolder
    );
  };

  return (
    <div className="bucket-page">
      <SplitPanel isShowMd={isShowMd} toggleShowMd={toggleShowMd}>
        <div className="bucket-page__sidebar">
          <BucketObjectsTreeControl
            toggleShowMd={toggleShowMd}
          />
        </div>
        <div className="bucket-page__controls bucket-control">
          <div className="bucket-control__buttons">
            <SmallHeaderLogo />
            <BucketObjectsActionsControl
              onCreateFolder={showCreateFolderDialog}
              onMoveFolder={showMoveFolderDialog}
              onDelete={showDeleteObjectsDialog}
              uploadFiles={uploadFiles}
              toggleShowSideBar={toggleShowMd}
              onAccessRights={showAccessRightsDialog}
            ></BucketObjectsActionsControl>
          </div>
          <div className="bucket-control__navigation">
            <NavigationControl
              selectedFileName={selectedSingleFile ? getFileNameByPrefix(selectedSingleFile.fullName) : ""}
            />
          </div>
          <BucketObjectsExplorerControl
            singleSelectedFile={selectedSingleFile ? selectedSingleFile.fullName : ""}
            onSelectSingleFile={handleSingleFileClick}
            emptyFolderCaption={
              currentState.hasStateType(StateType.Search)
                ? t("search.emptySearchResult")
                : t("headers.empty")
            }
            uploadFiles={uploadFiles}
          />
          <div className="bucket-control__selected-file">
            <SelectedFilePanel onFileDelete={showDeleteSingleFileDialog} />
          </div>
        </div>
      </SplitPanel>

      <FileVersionsModal isOpen={showFileVersions} onClose={closeFileVersion} />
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
