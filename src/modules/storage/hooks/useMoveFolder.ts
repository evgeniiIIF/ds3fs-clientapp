import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { moveBucketFolder, setErrorMessage } from "@storage/slices/bucketObjects/bucketObjects-action";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { useDrag, useDrop } from "react-dnd";
import { useRef } from "react";
import { getParentPrefix } from "@storage/slices/bucketObjects/bucketObjects-helpers";
import { GlobalModalService } from "@share/services";
import { workerService } from "@storage/services/workerProxy.service";
import { getCurrentFolder } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { useNavigate } from "react-router";
import { useBucketName } from "./useBucket";

export const useMoveFolder = <T extends HTMLElement = HTMLDivElement>(folder: BucketFolder) => {
  const bucketName = useBucketName();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const moveFolderRef = useRef<T>(null);
  const currentFolder = useAppSelector(getCurrentFolder);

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

    if (currentFolder.prefix === moveFolderPrefix) {
      navigate(`?prefix=${targetPrefix}`);
    }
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
      if (dragItem.id === folder.id) return;
      if (folder.prefix === getParentPrefix(dragItem.prefix)) return;

      GlobalModalService.showConfirmDialog({
        title: "Переместить папку?",
        subTitle: `Вы действительно хотите переместить папку ${dragItem.prefix} в ${folder.prefix}?`,
        confirmText: "Переместить",
        confirmColor: "green",
        onConfirm: () => onMoveFolder(bucketName, dragItem.prefix, folder.prefix),
      });
    },
    collect: (monitor) => ({
      isOver: monitor.isOver() && monitor.getItem().id !== folder.id && folder.prefix !== getParentPrefix(monitor.getItem().prefix),
    }),
  });

  dragRef(dropRef(moveFolderRef));

  return {
    moveFolderRef,
    isOver,
    isDragging,
  };
};