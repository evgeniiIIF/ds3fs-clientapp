import { FC } from "react";
import { useDrag, useDrop } from "react-dnd";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { BucketObjectsTreeNode, IBucketObjectsTreeNodeProps } from "./BucketObjectsTreeNode";

export const DndBucketObjectsTreeNode: FC<IBucketObjectsTreeNodeProps> = ({ folder, ...props }) => {

  const [{ isDragging }, dragRef] = useDrag({
    type: "bucketObject",
    item: folder,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, dropRef] = useDrop({
    accept: "bucketObject",
    drop: (dragItem: BucketFolder) => {
      if (dragItem.id === folder.id) return;
      console.log({ dragItem, dropItem: folder });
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