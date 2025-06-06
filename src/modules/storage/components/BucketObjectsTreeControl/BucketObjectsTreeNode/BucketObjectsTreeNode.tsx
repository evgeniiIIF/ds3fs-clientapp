import "./BucketObjectsTreeNode.scss";
import { Text } from "@consta/uikit/Text";
import { FC, useRef, useState } from "react";
import { IconArrowDown } from "@consta/icons/IconArrowDown";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { useTooltipVisibility } from "@share/hooks/useTooltipVisibility";
import { IconFolderOpen } from "@consta/icons/IconFolderOpen";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-slice";

export interface IBucketObjectsTreeNodeProps {
  folder: BucketFolder;
  selectedFolder: BucketFolder | null;
  onFolderClick(folder: BucketFolder): void;
}

export const BucketObjectsTreeNode: FC<IBucketObjectsTreeNodeProps> = ({
  folder,
  selectedFolder,
  onFolderClick,
}) => {
  const [isExpand, setExpand] = useState<boolean>(false);
  const itemRef = useRef<HTMLDivElement>(null);

  const folderClick = (folder: BucketFolder) => {
    setExpand(true);
    onFolderClick(folder);
  };

  const handleExpandClick = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isExpand) {
      folderClick(folder);
    } else {
      setExpand(!isExpand);
    }
  };

  const folders = folder.folders ?? [];
  const isSelected = selectedFolder?.prefix === folder.prefix;

  const sourceRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  useTooltipVisibility(sourceRef, targetRef);

  return (
    <div className="item-objects-tree">
      <div
        ref={itemRef}
        className="item-objects-tree__item"
        style={isSelected ? { backgroundColor: "var(--ui-color-bg-1-selected)" } : {}}
        onClick={() => folderClick(folder)}
      >
        <div
          className="item-objects-tree__arrow"
          onClick={(e) => handleExpandClick(e)}
          style={{
            transform: isExpand ? "rotate(0deg)" : "rotate(-90deg)",
            // TODO у конечных папок не должно быть стрелок, там нечему раскрываться (нет подпапок).
            // folder.folders при инициализации === []
            // opacity: folders.length ? 1 : 0,
            // pointerEvents: folders.length ? 'auto': 'none'
          }}
        >
          <IconArrowDown view="primary" size="s" />
        </div>
        <div className="item-objects-tree__icon">
          {isExpand ?
            <IconFolderOpen size="s" view="ghost" />
            :
            <IconFolderClosed size="s" view="ghost" />
          }
        </div>
        <div className="item-objects-tree__name">
          <div className="item-objects-tree__name--source" ref={sourceRef}>
            <Text view="primary" size="s" weight="regular" lineHeight="m">{folder.name}</Text>
          </div>
          <div className="item-objects-tree__name--target" ref={targetRef}>
            <Text view="primary" size="s" weight="regular" lineHeight="m">{folder.name}</Text>
          </div>
        </div>
      </div>
      {folders.map((t, i) => {
        return (
          <div
            className="item-objects-tree__subtree"
            key={i}
            style={isExpand ? { display: "block" } : { display: "none" }}
          >
            <BucketObjectsTreeNode
              selectedFolder={selectedFolder}
              onFolderClick={folderClick}
              folder={t}
            />
          </div>
        );
      })}
    </div>
  );
};
