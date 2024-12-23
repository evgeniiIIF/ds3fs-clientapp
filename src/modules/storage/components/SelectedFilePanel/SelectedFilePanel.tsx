import { FileInfoControl, FileInfoPreview } from "@modules/components";
import { BucketTreeFolder } from "@modules/models";
import { ExplorerFileContent, objectsExplorerService } from "@modules/services";
import { useObservable } from "@share/hooks";
import { UILoader, UISidebar } from "@UIKit";
import { Dispatch, FC, SetStateAction, useState } from "react";
import "./SelectedFilePanel.scss";

interface SelectedFilePanelProps {
  folder: BucketTreeFolder | null;
  setIsOpenDeleteModal: Dispatch<SetStateAction<boolean>>;
}
export const SelectedFilePanel: FC<SelectedFilePanelProps> = ({
  setIsOpenDeleteModal,
}) => {
  const file = useObservable<ExplorerFileContent | undefined>(
    objectsExplorerService.selectedSingleFile
  );
  const fileIsLoading = useObservable<boolean>(
    objectsExplorerService.fileIsLoading
  );
  const [viewMode, setViewMode] = useState<boolean>(false);

  const clearInfo = () => {
    objectsExplorerService.clearSingleFileSelection();
  };

  const panelIsOpen = !!file;

  return (
    <UISidebar
      isOpen={panelIsOpen}
      onClose={clearInfo}
      size={viewMode ? "full" : "m"}
      hasOverlay={false}
    >
      <div className="selected-file-panel">
        <div className="selected-file-panel__body">
          {file?.fileInfo &&
            (viewMode ? (
              <FileInfoPreview
                onClose={clearInfo}
                setIsOpenDeleteModal={setIsOpenDeleteModal}
                fileInfo={file.fileInfo}
                viewMode={viewMode}
                setViewMode={setViewMode}
              ></FileInfoPreview>
            ) : (
              <FileInfoControl
                onClose={clearInfo}
                setIsOpenDeleteModal={setIsOpenDeleteModal}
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
    </UISidebar>
  );
};
