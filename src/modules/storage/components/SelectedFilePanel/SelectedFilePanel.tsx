import { FileInfoControl, FileInfoPreview } from "@storage/components";
import { ExplorerFileContent, objectsExplorerService } from "@storage/services";
import { useObservable } from "@share/hooks";
import { UILoader } from "@UIKit";
import { FC, useEffect, useState } from "react";
import { exploreStateService, NavigationState, StateType } from "@storage/states/exploreState.service";
import { Sidebar } from "@consta/uikit/Sidebar";
import "./SelectedFilePanel.scss";

interface SelectedFilePanelProps {
  onFileDelete(): void;
}
export const SelectedFilePanel: FC<SelectedFilePanelProps> = ({
  onFileDelete
}) => {
  const file = useObservable<ExplorerFileContent | undefined>(objectsExplorerService.selectedSingleFile);
  const fileIsLoading = useObservable<boolean>(objectsExplorerService.fileIsLoading);
  const currentState = useObservable<NavigationState>(exploreStateService.currentState);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  useEffect(() => {
    setIsOpen(currentState.hasStateType(StateType.FileView) && currentState.hasStateParam("Properties")
    );
  }, [currentState]);

  const [viewMode, setViewMode] = useState<boolean>(false);

  const clearInfo = () => {
    objectsExplorerService.clearSingleFileSelection();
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
          {file?.fileInfo &&
            (viewMode ? (
              <FileInfoPreview
                onClose={clearInfo}
                onFileDelete={onFileDelete}
                fileInfo={file.fileInfo}
                viewMode={viewMode}
                setViewMode={setViewMode}
              ></FileInfoPreview>
            ) : (
              <FileInfoControl
                onClose={clearInfo}
                onFileDelete={onFileDelete}
                fileInfo={file.fileInfo}
                viewMode={viewMode}
                setViewMode={setViewMode}
              ></FileInfoControl>
            ))}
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
