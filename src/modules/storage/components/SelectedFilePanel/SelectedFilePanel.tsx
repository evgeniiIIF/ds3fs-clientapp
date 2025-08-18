import { FileInfoControl, FileInfoPreview } from "@storage/components";
import { ExplorerFileContent, objectsExplorerService } from "@storage/services";
import { useObservable } from "@share/hooks";
import { UILoader } from "@UIKit";
import { FC, useEffect, useState } from "react";
import { exploreStateService, NavigationState } from "@storage/states/exploreState.service";
import { Sidebar } from "@consta/uikit/Sidebar";
import { Button } from "@consta/uikit/Button";
import { StateType } from "@storage/states/model";
import { TagModel } from "@storage/models/tag.model";
import { useBucketName } from "@storage/hooks/useBucket";
import { BucketFileInfo } from "@storage/models";
import { t } from "i18next";
import { StorageModalService } from "@storage/services/modals/storageModal.service";
import "./SelectedFilePanel.scss";
import { ResponseResultType } from "@core/api";

interface SelectedFilePanelProps {
  onFileDelete(): void;
}

export const SelectedFilePanel: FC<SelectedFilePanelProps> = ({ onFileDelete }) => {
  const bucketName = useBucketName();


  const openEditTagsDialog = () => {
    if (fileInfo) {
      StorageModalService.showEditTagsDialog(bucketName, fileInfo, onTagsChange);
    }
  };
  const file = useObservable<ExplorerFileContent | undefined>(objectsExplorerService.selectedSingleFile);
  const fileIsLoading = useObservable<boolean>(objectsExplorerService.fileIsLoading);
  const currentState = useObservable<NavigationState>(exploreStateService.currentState);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  useEffect(() => {
    setIsOpen(currentState.hasStateType(StateType.FileView) && currentState.hasStateParam("Properties")
    );
  }, [currentState]);

  const [viewMode, setViewMode] = useState<boolean>(false);
  const [fileInfo, setFileInfo] = useState<BucketFileInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFileInfo(null);
    if (file?.fileInfo) {
      setFileInfo(file.fileInfo);
    }

    if (file) {
      setError(getErrorText(file.resultType));
    }
  }, [file]);

  const getErrorText = (resultType: ResponseResultType) => {
    switch(resultType) {
      case ResponseResultType.Success:
        return null;
      case ResponseResultType.Forbidden:
        return t("errors.noFileViewPermission");
      default: 
        return t("errors.fileGetContentError");
    }
  };

  const clearInfo = () => {
    objectsExplorerService.clearSingleFileSelection();
  };

  const onTagsChange = (tags: TagModel[]) => {
    objectsExplorerService.updateSelectedFileInfo({ tags: tags });
  };

  const refreshFileData = async () => {
    await objectsExplorerService.refreshSelectedFile(bucketName, true);
  };

  return (
    <Sidebar
      isOpen={isOpen}
      size={viewMode ? "full" : "m"}
      hasOverlay={false}
      style={{ maxWidth: "600px" }}
    >
      <div className="selected-file-panel">
        <div className="selected-file-panel__body">
          {!fileIsLoading && fileInfo &&
            (viewMode ? (
              <FileInfoPreview
                onClose={clearInfo}
                onFileDelete={onFileDelete}
                fileInfo={fileInfo}
                viewMode={viewMode}
                setViewMode={setViewMode}
                openEditTagsDialog={openEditTagsDialog}
              ></FileInfoPreview>
            ) : (
              <FileInfoControl
                onFileDelete={onFileDelete}
                fileInfo={fileInfo}
                viewMode={viewMode}
                setViewMode={setViewMode}
                onRefresh={refreshFileData}
                onClose={clearInfo}
                openEditTagsDialog={openEditTagsDialog}
              ></FileInfoControl>
            ))}
          {!fileIsLoading && error && (
            <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: "16px", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
              <span style={{ color: "red", fontSize: "14px" }}>{error} {file?.fullName}</span>
              <br></br>
              <div style={{ display: "flex", justifyContent: "space-evenly", margin: "0 16px", width: "100%" }}>
                <Button form="round" className="button-md" label="Обновить" onClick={refreshFileData}></Button>
                <Button form="round" view="ghost" label="Закрыть" onClick={clearInfo}></Button>
              </div>
            </div>
          )}
        </div>
        {fileIsLoading && (
          <div className="selected-file-panel__spinner">
            <UILoader />
          </div>
        )}
      </div>
    </Sidebar>
  );
};
