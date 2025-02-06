import { FileInfoControl, FileInfoPreview } from "@storage/components";
import { ExplorerFileContent, objectsExplorerService } from "@storage/services";
import { useObservable } from "@share/hooks";
import { UILoader } from "@UIKit";
import { FC, useEffect, useState } from "react";
import { exploreStateService, NavigationState } from "@storage/states/exploreState.service";
import { Sidebar } from "@consta/uikit/Sidebar";
import { StateType } from "@storage/states/model";
import { useBucketName } from "@storage/hooks/useBucket";
import "./SelectedFilePanel.scss";
import { BucketFileInfo } from "@storage/models";
import { EditTagsDialog } from "../Dialogs/EditTagsDialog/EditTagsDialog";

interface SelectedFilePanelProps {
  onFileDelete(): void;
}
export const SelectedFilePanel: FC<SelectedFilePanelProps> = ({
  onFileDelete
}) => {
  const bucketName = useBucketName();
  
  const [isOpenEditTagsDialog, setIsOpenEditTagsDialog] =
    useState<boolean>(false);

  const openEditTagsDialog = () => {
    setIsOpenEditTagsDialog(true);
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

  useEffect(() => {
    setFileInfo(null);
    if (file?.fileInfo) {
      setFileInfo(file.fileInfo);
    }
  }, [file]);

  const clearInfo = () => {
    objectsExplorerService.clearSingleFileSelection();
  };

  const onTagsChange = (tags: Record<string,string>) => {
    objectsExplorerService.updateSelectedFileInfo({ tags: tags });
  }

  const refreshFileData = async () => {
    await objectsExplorerService.refreshSelectedFile(bucketName);
  }

  return (
    <Sidebar
      isOpen={isOpen}
      size={viewMode ? "full" : "m"}
      hasOverlay={false}
      style={{ maxWidth: "600px" }}
    >
      <div className="selected-file-panel">
        <div className="selected-file-panel__body">
          {fileInfo &&
            !fileIsLoading &&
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
        </div>
        {fileIsLoading && (
          <div className="selected-file-panel__spinner">
            <UILoader />
          </div>
        )}
        {fileInfo && (
          <EditTagsDialog
            isOpen={isOpenEditTagsDialog}
            fileInfo={fileInfo}
            onClose={() => setIsOpenEditTagsDialog(false)}
            onTagsChange={onTagsChange}
          />
        )}
      </div>
    </Sidebar>
  );
};
