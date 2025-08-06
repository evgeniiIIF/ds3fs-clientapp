import { objectsExplorerService } from "@storage/services";
import { useObservable } from "@share/hooks";
import { FC, useEffect, useState } from "react";
import { exploreStateService, NavigationState, runControlAction } from "@storage/states/exploreState.service";
import { Sidebar } from "@consta/uikit/Sidebar";
import { ControlAction, StateType } from "@storage/states/model";
import "./SelectedFolderPanel.scss";
import { IconClose } from "@consta/icons/IconClose";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { Text } from "@consta/uikit/Text";
import { ObjectsInfoList } from "../ObjectsInfoList/ObjectsInfoList";
import { FolderActionsControl } from "./FolderActionsControl/FolderActionsControl";

export const SelectedFolderPanel: FC = () => {
  const folder = useObservable<BucketFolder | undefined>(objectsExplorerService.selectedSingleFolder);
  const currentState = useObservable<NavigationState>(exploreStateService.currentState);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  useEffect(() => {
    setIsOpen(currentState.hasStateType(StateType.FolderView));
  }, [currentState]);

  const handleClose = () => {
    /**
     * TODO:
     * если открыть сначала окно папки, а поверх открыть окно файла,
     * то в дальнейшем при открытии файла будет открываться окно папки
     */
    runControlAction(ControlAction.CloseSelectFolder);
    objectsExplorerService.clearSingleFolderSelection();
  };

  return (
    <Sidebar
      isOpen={isOpen}
      size={"m"}
      hasOverlay={false}
      style={{ maxWidth: "600px" }}
    >
      <div className="selected-folder-panel">
        <div className="selected-folder-panel__body">
          <div className="selected-folder-panel__title">
            <Text view="normal" size="l">{folder?.name}</Text>
          </div>

          <FolderActionsControl />

          <ObjectsInfoList items={[
            { title: "Кол-во файлов", value: folder?.folders.length ?? 0 },
            { title: "Кол-во папок", value: folder?.files.length ?? 0 },
          ]} />

          <button className="file-info-preview__close" onClick={handleClose}>
            <IconClose view="primary" size="s" />
          </button>
        </div>
      </div>
    </Sidebar>
  );
};
