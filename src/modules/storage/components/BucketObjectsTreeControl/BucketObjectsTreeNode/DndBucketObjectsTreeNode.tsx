import { FC } from "react";
import { useDrag, useDrop } from "react-dnd";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { useBucketName } from "@storage/hooks/useBucket";
import { workerService } from "@storage/services/workerProxy.service";
import { useAppDispatch } from "@storage/slices/store";
import { moveBucketFolder, setErrorMessage } from "@storage/slices/bucketObjects/bucketObjects-action";
import { BucketObjectsTreeNode, IBucketObjectsTreeNodeProps } from "./BucketObjectsTreeNode";

export const DndBucketObjectsTreeNode: FC<IBucketObjectsTreeNodeProps> = ({ folder, ...props }) => {
  const bucketName = useBucketName();
  const dispatch = useAppDispatch();

  const [{ isDragging }, dragRef] = useDrag({
    type: "bucketObject",
    item: folder,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, dropRef] = useDrop({
    accept: "bucketObject",
    drop: async (dragItem: BucketFolder) => {
      if (dragItem.id === folder.id) return;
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
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  return (
    <div
      className="dnd-item-objects-tree"
      style={{
        backgroundColor: isOver ? "var(--ui-color-bg-1-hover)" : undefined,
        opacity: isDragging ? 0.5 : undefined,
      }}
    >
      <BucketObjectsTreeNode folder={folder} dndRefs={{ dragRef, dropRef }} {...props} />
    </div>
  );
};