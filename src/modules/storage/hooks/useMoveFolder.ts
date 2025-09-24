import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { workerService } from "@storage/services/workerProxy.service";
import { moveBucketFolder, setErrorMessage } from "@storage/slices/bucketObjects/bucketObjects-action";
import { useAppDispatch } from "@storage/slices/store";
import { ConnectDragSource, ConnectDropTarget, useDrag, useDrop } from "react-dnd";
import { useState } from "react";
import { useBucketName } from "./useBucket";

export interface MoveFolderProps {
  isDragging: boolean;
  isOver: boolean;
  isLoading: boolean;
  dragRef: ConnectDragSource;
  dropRef: ConnectDropTarget;
}

export const useMoveFolder = (folder: BucketFolder): MoveFolderProps => {
  const bucketName = useBucketName();
  const dispatch = useAppDispatch();

  const [isLoading, setIsLoading] = useState<boolean>(false);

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
      setIsLoading(true);
      const isMoved = await workerService.moveObject(bucketName, dragItem.prefix, folder.prefix);

      if (isMoved) {
        dispatch(moveBucketFolder({
          from: dragItem.prefix,
          to: folder.prefix,
        }));
      } else {
        dispatch(setErrorMessage({
          key: `${Date()}createFolder`,
          message: "Ошибка перемещения папки",
          status: "alert",
        }));
      }

      setIsLoading(false);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver() && monitor.getItem().id !== folder.id,
    }),
  });

  return {
    isOver,
    isDragging,
    isLoading,
    dragRef,
    dropRef,
  };
};