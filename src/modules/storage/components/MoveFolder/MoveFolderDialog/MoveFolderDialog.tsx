import React, { useState } from "react";
import { UIButton, UILoader } from "@UIKit";
import { IMoveFolderDialogProps } from "@storage/services/modals/storageModalTypes";
import { Text } from "@consta/uikit/Text";
import { ModalWindow } from "@share/services/modals/components/modalWindow/ModalWindow";
import { getFolderNameByPrefix, getFolderPrefixWithoutLastSlash, joinPaths } from "@share/helpers/fileNames.helper";
import { workerService } from "@storage/services/workerProxy.service";
import { getParentPrefix } from "@storage/slices/bucketObjects/bucketObjects-helpers";
import { MoveFolderObjectSelector } from "../MoveFolderObjectSelector/MoveFolderObjectSelector";
import "./MoveFolderDialog.scss";

export const MoveFolderDialog: React.FC<IMoveFolderDialogProps> = ({
  moveFolderPrefix,
  defaultTargetFolderPrefix,
  bucketName,
  resolve
}) => {

  const [targetPrefix, setTargetPrefix] = useState<string | undefined>(defaultTargetFolderPrefix);
  const [actionDisabled, setActionDisabled] = useState<boolean>(!defaultTargetFolderPrefix);
  const [isRequestRunning, setRequestRunning] = useState<boolean>(false);

  const close = () => {
    resolve({ isCompleted: false, resultFolderName: "" });
  };

  const onClose = () => {
    close();
  };

  const handleMoveAction = async () => {
    if (targetPrefix === undefined) return;

    setRequestRunning(true);
    try {
      const result = await workerService.moveObject(bucketName, moveFolderPrefix, targetPrefix);
      resolve({ isCompleted: result.isSuccess, resultFolderName: targetPrefix, message: result.message });
    } finally {
      setRequestRunning(false);
    }
  };

  const folderSelectHandler = (folder: string) => {
    setTargetPrefix(folder);
    setActionDisabled(joinPaths(folder.split("/").filter(Boolean)) === joinPaths(getParentPrefix(moveFolderPrefix).split("/").filter(Boolean)));
  };

  return (
    <ModalWindow isOpen={true} onClose={onClose}>
      <div className="modal-ui">
        <Text size="xl" view="primary">
          Перемещение папки
        </Text>
        <div className="modal-ui__body" style={{ display: "flex", flexDirection: "column", position: "relative" }}>
          <div style={{ height: "70px", marginTop: "4px" }}>
            <Text size="s" view="normal">Перемещаемая папка (что?): {getFolderNameByPrefix(moveFolderPrefix)}</Text>
            <Text size="xs" view="primary">{getFolderPrefixWithoutLastSlash(moveFolderPrefix)}</Text>
            <Text size="s" style={{ marginTop: "2px" }} view="normal">Перемещаем в (куда?): {targetPrefix !== undefined ? getFolderNameByPrefix(targetPrefix, !targetPrefix.length) : "-"}</Text>
            <Text size="xs" view="primary">{targetPrefix !== undefined ? `/${getFolderPrefixWithoutLastSlash(targetPrefix)}` : "-"}</Text>
          </div>
          <MoveFolderObjectSelector moveFolderPrefix="" bucketName={bucketName} onFolderSelect={folderSelectHandler}></MoveFolderObjectSelector>
          {isRequestRunning && <div className="modal-ui__spinner-container">
            <UILoader></UILoader>
          </div>}
        </div>
        <div className="modal-ui__footer">
          <UIButton
            label={"Отмена"}
            onClick={() => onClose()}
            view="ghost"
            customVariant="gray"
          />
          <UIButton
            label={"Переместить"}
            onClick={() => handleMoveAction()}
            view="primary"
            customVariant="green"
            disabled={actionDisabled || isRequestRunning}
          />
        </div>
      </div>
    </ModalWindow>
  );
};