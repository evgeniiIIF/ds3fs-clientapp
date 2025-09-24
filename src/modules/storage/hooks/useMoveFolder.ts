import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { moveBucketFolder, setErrorMessage } from "@storage/slices/bucketObjects/bucketObjects-action";
import { useAppDispatch } from "@storage/slices/store";
import { useDrag, useDrop } from "react-dnd";
import { StorageModalService } from "@storage/services/modals/storageModal.service";
import { useNavigate } from "react-router";
import { useRef } from "react";
import { useBucketName } from "./useBucket";
import { useUserActions } from "./useUserActions";

export const useMoveFolder = <T extends HTMLElement = HTMLDivElement>(folder: BucketFolder) => {
  const bucketName = useBucketName();
  const userActions = useUserActions(folder.prefix);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const moveFolderRef = useRef<T>(null);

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

      const result = await StorageModalService.showMoveFolderDialog(bucketName, dragItem.prefix, folder.prefix);
      if (!result.isCompleted && result.resultFolderName) {
        dispatch(setErrorMessage({
          key: `${Date()}createFolder`,
          message: "Ошибка перемещения папки",
          status: "alert",
        }));
      }
      if (result.isCompleted) {
        dispatch(moveBucketFolder({
          from: dragItem.prefix,
          to: result.resultFolderName,
        }));
        navigate(`?prefix=${result.resultFolderName}`);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver() && monitor.getItem().id !== folder.id,
    }),
  });

  if (userActions.moveFolder) {
    dragRef(dropRef(moveFolderRef));
  }

  return {
    moveFolderRef,
    isOver,
    isDragging,
  };
};