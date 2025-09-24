import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { moveBucketFolder, setErrorMessage } from "@storage/slices/bucketObjects/bucketObjects-action";
import { useAppDispatch } from "@storage/slices/store";
import { ConnectDragSource, ConnectDropTarget, useDrag, useDrop } from "react-dnd";
import { StorageModalService } from "@storage/services/modals/storageModal.service";
import { useNavigate } from "react-router";
import { useBucketName } from "./useBucket";

export interface MoveFolderProps {
  isDragging: boolean;
  isOver: boolean;
  dragRef: ConnectDragSource;
  dropRef: ConnectDropTarget;
}

export const useMoveFolder = (folder: BucketFolder): MoveFolderProps => {
  const bucketName = useBucketName();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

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

  return {
    isOver,
    isDragging,
    dragRef,
    dropRef,
  };
};