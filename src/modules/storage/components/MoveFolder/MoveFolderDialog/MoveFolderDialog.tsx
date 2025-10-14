import React, { useMemo, useState } from "react";
import { UIButton, UILoader } from "@UIKit";
import { IMoveFolderDialogProps } from "@storage/services/modals/storageModalTypes";
import { Text } from "@consta/uikit/Text";
import { ModalWindow } from "@share/services/modals/components/modalWindow/ModalWindow";
import { getFolderNameByPrefix, getFolderPrefixWithoutLastSlash, joinPaths } from "@share/helpers/fileNames.helper";
import { workerService } from "@storage/services/workerProxy.service";
import { getParentPrefix } from "@storage/slices/bucketObjects/bucketObjects-helpers";
import { IconFolderOpen } from "@consta/icons/IconFolderOpen";
import { IconDataNull } from "@consta/icons/IconDataNull";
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

  const targetName = useMemo(() => {
    return targetPrefix !== undefined ? getFolderNameByPrefix(targetPrefix, !targetPrefix.length) : "-";
  }, [targetPrefix]);

  const getFolderPrefix = (prefix?: string) => {
    if (prefix === undefined) return "-";
    prefix = getFolderPrefixWithoutLastSlash(prefix).replaceAll("/", " / ");
    return prefix.length ? prefix : "/";
  };

  return (
    <ModalWindow isOpen={true} onClose={onClose}>
      <div className="modal-ui">
        <Text size="l" view="normal">
          Перемещение папки
        </Text>
        <div className="modal-ui__move-folder">
          <div className="modal-ui__move-folder__item">
            <Text size="s" view="primary" className="modal-ui__move-folder__item--title" weight="bold">Перемещаемая папка (что?):</Text>
            <IconFolderOpen view="ghost" className="modal-ui__move-folder__item--icon" size="l" />
            <Text size="s" view="normal" className="modal-ui__move-folder__item--name">{getFolderNameByPrefix(moveFolderPrefix)}</Text>
            <Text size="s" view="primary" className="modal-ui__move-folder__item--prefix">{getFolderPrefix(moveFolderPrefix)}</Text>
          </div>
          <div className="modal-ui__move-folder__item">
            <Text size="s" view="primary" className="modal-ui__move-folder__item--title" weight="bold">Перемещаем в (куда?):</Text>
            {getFolderPrefix(targetPrefix) === "/"
              ? (<>
                <IconDataNull view="ghost" className="modal-ui__move-folder__item--icon" size="l" />
                <Text size="s" view="normal" className="modal-ui__move-folder__item--bucketname">{bucketName}</Text>
              </>)
              : (<>
                <IconFolderOpen view="ghost" className="modal-ui__move-folder__item--icon" size="l" />
                <Text size="s" view="normal" className="modal-ui__move-folder__item--name">{targetName}</Text>
                <Text size="s" view="primary" className="modal-ui__move-folder__item--prefix">{getFolderPrefix(targetPrefix)}</Text>
              </>)}
          </div>
        </div>
        <div className="modal-ui__body" style={{ display: "flex", flexDirection: "column", position: "relative" }}>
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