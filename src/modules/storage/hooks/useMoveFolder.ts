import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { loadBucketObjects, moveBucketFolder, openFolder, setErrorMessage } from "@storage/slices/bucketObjects/bucketObjects-action";
import { useAppDispatch } from "@storage/slices/store";
import { useDrag, useDrop } from "react-dnd";
import { useRef } from "react";
import { getParentPrefix } from "@storage/slices/bucketObjects/bucketObjects-helpers";
import { GlobalModalService } from "@share/services";
import { workerService } from "@storage/services/workerProxy.service";
import { storageService } from "@storage/services";
import { useBucketName } from "./useBucket";

export const useMoveFolder = <T extends HTMLElement = HTMLDivElement>(folder: BucketFolder, isDrag = true, isDrop = true) => {
  const bucketName = useBucketName();
  const dispatch = useAppDispatch();
  const moveFolderRef = useRef<T>(null);

  const onMoveFolder = async (bucketName: string, moveFolderPrefix: string, targetPrefix: string) => {
    const result = await workerService.moveObject(bucketName, moveFolderPrefix, targetPrefix);

    if (!result.isSuccess) {
      dispatch(setErrorMessage({
        key: `${Date()}createFolder`,
        message: result.message ?? "Ошибка перемещения папки",
        status: "alert",
      }));
      return;
    }

    dispatch(moveBucketFolder({
      from: moveFolderPrefix,
      to: targetPrefix,
    }));

    dispatch(openFolder({ prefix: targetPrefix }));
    dispatch(loadBucketObjects({ prefix: targetPrefix, bucketId: bucketName, storageService: storageService }));
  };

  const getIsDrop = (dragFolder: BucketFolder, dropFolder: BucketFolder) => {
    const parentPrefix = getParentPrefix(dragFolder.prefix, false);
    return dragFolder.id !== dropFolder.id && dropFolder.prefix !== parentPrefix;
  };

  const [{ isDragging }, dragRef] = useDrag({
    type: "bucketFolder",
    item: folder,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, dropRef] = useDrop({
    accept: "bucketFolder",
    drop: async (dragItem: BucketFolder) => {
      if (!getIsDrop(dragItem, folder)) return;

      GlobalModalService.showConfirmDialog({
        title: "Переместить папку?",
        subTitle: `Вы действительно хотите переместить папку ${dragItem.prefix} в ${folder.prefix.length ? folder.prefix : "корневую папку"}?`,
        confirmText: "Переместить",
        confirmColor: "green",
        onConfirm: () => onMoveFolder(bucketName, dragItem.prefix, folder.prefix),
      });
    },
    collect: (monitor) => ({
      isOver:
        monitor.isOver() && getIsDrop(monitor.getItem(), folder),
    }),
  });

  if (isDrag) dragRef(moveFolderRef);
  if (isDrop) dropRef(moveFolderRef);

  return {
    moveFolderRef,
    isOver,
    isDragging,
  };
};