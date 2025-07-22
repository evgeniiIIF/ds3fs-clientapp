import "./BucketObjectsTreeNode.scss";
import { Text } from "@consta/uikit/Text";
import { FC, useRef } from "react";
import { IconArrowDown } from "@consta/icons/IconArrowDown";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { useTooltipVisibility } from "@share/hooks/useTooltipVisibility";
import { IconFolderOpen } from "@consta/icons/IconFolderOpen";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { Loader } from "@consta/uikit/Loader";
import { IconDataNull } from "@consta/icons/IconDataNull";

export interface IBucketObjectsTreeNodeProps {
  folder: BucketFolder;
  selectedFolder: BucketFolder | null;
  onOpen: (folder: BucketFolder) => void;
  onClose?: (folder: BucketFolder) => void;
  prefix?: string;
  isBucket?: boolean;
}

export const BucketObjectsTreeNode: FC<IBucketObjectsTreeNodeProps> = ({
  folder,
  selectedFolder,
  onOpen,
  onClose = () => {},
  prefix,
  isBucket = false,
}) => {
  const itemRef = useRef<HTMLDivElement>(null);

  const folders = folder.folders ?? [];
  const {
    isOpen = false,
    isLoading = false,
    isLoaded = false,
    prefix: folderPrefix,
  } = folder;

  const isSelected = folderPrefix === selectedFolder?.prefix;
  const sourceRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  useTooltipVisibility(sourceRef, targetRef);

  const handleExpandClick = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isOpen) {
      onOpen(folder);
      return;
    }

    folder.isOpen = false;
    onClose(folder);
  };

  return (
    <div className="item-objects-tree">
      <div
        ref={itemRef}
        className="item-objects-tree__item"
        style={isSelected ? { backgroundColor: "var(--ui-color-bg-1-selected)" } : {}}
        onClick={() => {
          onOpen(folder);
        }}
      >
        <div
          className="item-objects-tree__arrow"
          onClick={(e) => handleExpandClick(e)}
          style={{
            transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)",
            opacity: folders.length || !isLoaded ? 1 : 0,
            pointerEvents: folders.length || !isLoaded ? "auto" : "none"
          }}
        >
          <IconArrowDown view="primary" size="s" />
        </div>
        <div className="item-objects-tree__icon">
          {isLoading
            ? <Loader size="s" type="circle" />
            : isBucket
              ? <IconDataNull size="s" view="ghost" />
              : isOpen
                ?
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
      {folders && folders.map((folder, i) => (
        <div
          className="item-objects-tree__subtree"
          key={i}
          style={isOpen ? { display: "block" } : { display: "none" }}
        >
          <BucketObjectsTreeNode
            selectedFolder={selectedFolder}
            folder={folder}
            onOpen={onOpen}
            onClose={onClose}
            prefix={prefix}
          />
        </div>
      ))}
    </div>
  );
};
