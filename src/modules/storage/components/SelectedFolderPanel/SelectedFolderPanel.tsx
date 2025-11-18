import { objectsExplorerService, storageService } from "@storage/services";
import { useObservable } from "@share/hooks";
import { FC, useEffect, useState } from "react";
import { exploreStateService, NavigationState, runControlAction } from "@storage/states/exploreState.service";
import { Sidebar } from "@consta/uikit/Sidebar";
import { ControlAction, StateType } from "@storage/states/model";
import "./SelectedFolderPanel.scss";
import { IconClose } from "@consta/icons/IconClose";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { Text } from "@consta/uikit/Text";
import { useAppDispatch } from "@storage/slices/store";
import { useBucketName } from "@storage/hooks/useBucket";
import { loadBucketObjects } from "@storage/slices/bucketObjects/bucketObjects-action";
import { UILoader } from "@UIKit";
import { ObjectsInfoList } from "../ObjectsInfoList/ObjectsInfoList";
import { FolderActionsControl } from "./FolderActionsControl/FolderActionsControl";

export const SelectedFolderPanel: FC = () => {
  const dispatch = useAppDispatch();
  const bucketName = useBucketName();

  const folder = useObservable<BucketFolder | undefined>(objectsExplorerService.selectedSingleFolder);
  const currentState = useObservable<NavigationState>(exploreStateService.currentState);

  const [isOpen, setIsOpen] = useState<boolean>(false);

  const handleClose = () => {
    runControlAction(ControlAction.CloseSelectFolder);
    objectsExplorerService.clearSingleFolderSelection();
  };

  useEffect(() => {
    setIsOpen(currentState.hasStateType(StateType.FolderView));
  }, [currentState]);

  useEffect(() => {
    if (folder?.prefix !== undefined && isOpen) {
      dispatch(loadBucketObjects({
        storageService,
        bucketId: bucketName,
        prefix: folder.prefix,
      }));
    }
  }, [dispatch, folder?.prefix, bucketName, isOpen]);

  return (
    <Sidebar
      isOpen={isOpen}
      size={"m"}
      hasOverlay={false}
      style={{ maxWidth: "600px" }}
    >
      <div className="selected-folder-panel">
        {folder?.isLoading
          ? <UILoader />
          : (
            <div className="selected-folder-panel__body">
              <div className="selected-folder-panel__title">
                <Text view="normal" size="l">{folder?.name}</Text>
              </div>

              {folder && <FolderActionsControl folder={folder} />}

              <ObjectsInfoList id={folder?.id} items={[
                { title: "Кол-во папок", value: folder?.folders.length ?? 0 },
                { title: "Кол-во файлов", value: folder?.files.length ?? 0 },
              ]} />

              <button className="file-info-preview__close" onClick={handleClose}>
                <IconClose view="primary" size="s" />
              </button>
            </div>
          )
        }
      </div>
    </Sidebar>
  );
};
