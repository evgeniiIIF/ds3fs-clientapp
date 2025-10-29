/* eslint-disable no-unreachable */
/* eslint-disable no-console */
import { FC, useState, useCallback, useEffect, useRef, useMemo } from "react";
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
  SelectedFilePanel,
  SelectedFolderPanel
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
import { GlobalModalService } from "@share/services";
import { FileVersionsModal } from "@storage/components/FileVersion/FileVersionModal/FileVersionModal";
import { ControlAction, StateType } from "@storage/states/model";
import { useBucketName } from "@storage/hooks/useBucket";
import { SearchObjectModel, searchService } from "@storage/services/search.service";
import { StorageModalService } from "@storage/services/modals/storageModal.service";
import { useTranslation } from "react-i18next";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import {
  cancelSearch,
  clearErrorMessage,
  deleteBucketObjects,
  loadBucketObjects as loadBucketObjectsAction,
  moveBucketFolder,
  openFolder,
  removeBucketObjects,
  searchBucketObjects,
  setErrorMessage,
  clearDeleteError
} from "@storage/slices/bucketObjects/bucketObjects-action";
import { getCurrentFolder, getHasFilter, getSelectedFiles, getSelectedToDelete } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { BucketFile, BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { ActivityLogDialog } from "@activityLog/services/modals/ActivityLogDialog/ActivityLogDialog";
import { PolicyModalService } from "../../../policy/services/modals/policyModal.service";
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

  const { isRootInit, selected, search, bucketTree, error: errorMessage, isVersioning, deleteError } = useAppSelector(state => state.bucketObjects);
  const selectedFiles: BucketFile[] = useAppSelector(getSelectedFiles);
  const selectedFoldersToDelete: BucketFolder[] = useAppSelector(getSelectedToDelete);
  const selectedFolder: BucketFolder = useAppSelector(getCurrentFolder);
  const hasSearchFilters: boolean = useAppSelector(getHasFilter);

  const prefix = searchParams.get("prefix") ?? "";
  const searchString = searchParams.get("search") ?? undefined;

  const currentState = useObservable<NavigationState>(exploreStateService.currentState);
  const searchObject = useObservable<SearchObjectModel>(searchService.searchObject);
  const showFileVersions = useObservable<boolean>(objectsExplorerService.showFileVersion);
  const selectedSingleFile = useObservable<ExplorerFileContent | undefined>(objectsExplorerService.selectedSingleFile);

  const isRootInitRef = useRef<boolean>(false);
  const [isRequestRunning] = useState<boolean>(false);
  const [isShowMd, setIsShowMd] = useState<boolean>(false);
  const [showActivityLogDialog, setShowActivityLogDialog] = useState<boolean>(false);

  const viewFileVersion = currentState.stateType === StateType.FileView && currentState.hasStateParam("FileVerisons");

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

  const handleSingleFileClick = (fileFullName: string) => {
    runControlAction(ControlAction.SelectFile);
    objectsExplorerService.selectSingleFile(bucketName, fileFullName);
  };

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
    await dispatch(deleteBucketObjects({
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

  const closeFileVersion = () => {
    objectsExplorerService.handelShowFileVersion(false);
  };

  const processError = (message: string) => {
    dispatch(setErrorMessage({ key: "0", message: message, status: "alert" }));
  };

  const onClearError = () => {
    dispatch(clearErrorMessage());
  };

  const toggleShowMd = (state: boolean) => {
    setIsShowMd(state);
  };

  const showDeleteObjectsDialog = () => {
    StorageModalService.showConfirmDeleteObjectsDialog(
      runDeleteObjects,
      selectedFiles.map((t) => t.name),
      selectedFoldersToDelete.map((t) => t.name),
    );
  };

  const showDeleteSingleFileDialog = () => {
    if (selectedSingleFile?.fileInfo) {
      StorageModalService.showConfirmDeleteObjectsDialog(
        runDeleteSelectedFile,
        [selectedSingleFile.fileInfo.name],
      );
    }
  };

  const showMoveFolderDialog = async () => {
    const moveFolder = selectedFolder?.prefix ?? "";

    if (moveFolder) {
      const result = await StorageModalService.showMoveFolderDialog(bucketName, moveFolder);
      if (!result.isCompleted && result.resultFolderName) {
        dispatch(setErrorMessage({
          key: `${Date()}createFolder`,
          message: "Ошибка перемещения папки",
          status: "alert",
        }));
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
    const result = await StorageModalService.showCreateFolderDialog(
      selectedFolder ?? bucketTree,
      bucketName
    );

    if (!result) return;

    if (result.isError) {
      dispatch(setErrorMessage({
        key: `${result.folderName}createFolder`,
        message: t("texts.createFolderError", {
          folderName: result.folderName,
        }),
        status: "alert",
      }));
    } else {
      navigate(`?prefix=${result.folderPrefix}`);
    }
  };

  const showAccessRightsDialog = async () => {
    await PolicyModalService.showAccessRightsDialog(
      bucketTree.id,
      bucketName,
      selectedFolder,
      isVersioning
    );
  };

  const showFolderChangesLogDialog = () => {
    setShowActivityLogDialog(true);
  };

  const emptyFolderCaption = useMemo(() => {
    if (currentState.hasStateType(StateType.Search)) {
      if (hasSearchFilters || search.params.searchString) {
        return t("search.emptySearchResult");
      } else {
        return t("search.enterSearchParams");
      }
    }

    return t("headers.empty");
  }, [currentState, hasSearchFilters, search.params.searchString, t]);

  /* Конструктор */
  useEffect(() => {
    return () => {
      dispatch(cancelSearch());
      exploreStateService.clear();
      globalService.clear();
    };
  }, [dispatch]);

  useEffect(() => {
    if (!deleteError) {
      return;
    }

    GlobalModalService.showAlertDialog({
      title: t("headers.deletionFailed"),
      subTitle: t("texts.reason", {
        errorMessage: deleteError.message ?? t("errors.unknownError"),
      })
    });

    dispatch(clearDeleteError());
  }, [deleteError, dispatch, t]);

  /* Загрузка корневой директории */
  useEffect(() => {
    if (!isRootInit) {
      dispatch(loadBucketObjectsAction({
        storageService,
        bucketId: bucketName,
      }));
    }
  }, [isRootInit, bucketName, dispatch]);

  /* Загрузка текущей директории */
  useEffect(() => {
    runControlAction(ControlAction.FolderClick);
    dispatch(openFolder({ prefix, isNavigateToPrefix: true }));
    dispatch(loadBucketObjectsAction({
      storageService,
      bucketId: bucketName,
      prefix: prefix,
      updateHierarchy: true,
    }));
  }, [prefix, dispatch, bucketName]);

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

  useEffect(() => {
    if (
      !currentState.hasStateType(StateType.FileView) ||
      currentState.stateType === StateType.Search
    ) {
      objectsExplorerService.clearSingleFileSelection();
    }
  }, [currentState]);

  useEffect(() => {
    if (isRootInit) {
      actualizeQueryString(prefix);
    }
  }, [prefix, actualizeQueryString, isRootInit]);

  useEffect(() => {
    if (!selectedSingleFile) {
      runControlAction(ControlAction.CloseFileProperties);
    }
  }, [selectedSingleFile]);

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
              onFolderChangesLog={showFolderChangesLogDialog}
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
            emptyFolderCaption={emptyFolderCaption}
            uploadFiles={uploadFiles}
          />
          <div className="bucket-control__selected-file">
            <SelectedFilePanel onFileDelete={showDeleteSingleFileDialog} />
            <SelectedFolderPanel />
          </div>
        </div>
      </SplitPanel>
      {selectedSingleFile?.fileInfo && <FileVersionsModal
        isOpen={showFileVersions}
        selectedSingleFile={selectedSingleFile.fileInfo}
        onClose={closeFileVersion}
      />}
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
        {errorMessage && (
          <SnackBar
            items={[errorMessage]}
            progressView="spinText"
            onItemClose={() => {
              onClearError();
            }}
          />
        )}
      </div>
      {showActivityLogDialog && (
        <ActivityLogDialog closeDialog={() => setShowActivityLogDialog(false)} />
      )}
    </div>
  );
};
