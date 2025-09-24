import { FC } from "react";
import { useMoveFolder } from "@storage/hooks/useMoveFolder";
import { BucketObjectsTreeNode, IBucketObjectsTreeNodeProps } from "./BucketObjectsTreeNode";

export const DndBucketObjectsTreeNode: FC<IBucketObjectsTreeNodeProps> = ({ folder, ...props }) => {
  const { isDragging, isOver, dragRef, dropRef } = useMoveFolder(folder);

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