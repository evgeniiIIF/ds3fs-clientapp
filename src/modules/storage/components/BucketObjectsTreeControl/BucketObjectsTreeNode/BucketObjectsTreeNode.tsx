import "./BucketObjectsTreeNode.scss";
import { BucketTreeFolder } from "@modules/models";
import { primaryTextProps } from "@share/textProps";
import { UIText } from "@UIKit";
import { FC, useRef, useState } from "react";
import { IconArrowDown } from "@consta/icons/IconArrowDown";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";

export interface IBucketObjectsTreeNodeProps {
  folder: BucketTreeFolder;
  selectedFolder: BucketTreeFolder | null;
  onFolderClick(folder: BucketTreeFolder): void;
}

export const BucketObjectsTreeNode: FC<IBucketObjectsTreeNodeProps> = ({
  folder,
  selectedFolder,
  onFolderClick,
}) => {
  const [isExpand, setExpand] = useState<boolean>(false);
  const [isHasTooltip, setIsHasTooltip] = useState(false);
  const itemRef = useRef<HTMLDivElement>(null);
  const itemNameRef = useRef<HTMLDivElement>(null);

  const folderClick = (folder: BucketTreeFolder) => {
    setExpand(true);
    onFolderClick(folder);
  };

  const handleExpandClick = () => {
    if (!isExpand) {
      folderClick(folder);
    } else {
      setExpand(!isExpand);
    }
  };

  const folders = folder.folders ?? [];
  const isSelected = selectedFolder?.prefix === folder.prefix;

  const handleMouseEnter = () => {
    const itemRight = itemRef.current?.getBoundingClientRect().right;
    const nameRight = itemNameRef.current?.getBoundingClientRect().right;
    const IsExceed = itemRight && nameRight && itemRight < nameRight;
    if (IsExceed) {
      setIsHasTooltip(true);
    } else {
      setIsHasTooltip(false);
    }
  };

  return (
    <div className="item-objects-tree">
      <div
        ref={itemRef}
        onMouseEnter={handleMouseEnter}
        className={`item-objects-tree__item ${isHasTooltip ? "item-objects-tree__item--with-tooltip" : ""}`}
        style={
          isSelected ? { backgroundColor: "var(--ui-color-bg-1-selected)" } : {}
        }
      >
        <div
          className="item-objects-tree__arrow"
          onClick={() => handleExpandClick()}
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
        <div
          ref={itemNameRef}
          className="item-objects-tree__name"
          onClick={() => folderClick(folder)}
        >
          <IconFolderClosed size="s" view="ghost" />
          <UIText {...primaryTextProps}>{folder.name}</UIText>
          {/* {
            <TextWithTooltip tooltipProps={{ content: folder.name, direction: 'leftStartUp', style: { background: 'red' } }}>
            </TextWithTooltip>
          } */}
        </div>
        {isHasTooltip && (
          <div
            className="item-objects-tree__name item-objects-tree__name--with-tooltip"
            onClick={() => folderClick(folder)}
          >
            <IconFolderClosed size="s" view="ghost" />
            <UIText {...primaryTextProps}>{folder.name}</UIText>
          </div>
        )}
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
