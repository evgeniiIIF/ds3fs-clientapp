import "./BucketObjectsTreeNode.scss";
import { Text } from "@consta/uikit/Text";
import { FC, useRef } from "react";
import { IconArrowDown } from "@consta/icons/IconArrowDown";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { useTooltipVisibility } from "@share/hooks/useTooltipVisibility";
import { IconFolderOpen } from "@consta/icons/IconFolderOpen";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { closeFolder, loadBucketObjects } from "@storage/slices/bucketObjects/bucketObjects-action";
import { useNavigate, useParams } from "react-router";
import { storageService } from "@storage/services";
import { Loader } from "@consta/uikit/Loader";

export interface IBucketObjectsTreeNodeProps {
  folder: BucketFolder;
}

export const BucketObjectsTreeNode: FC<IBucketObjectsTreeNodeProps> = ({
  folder,
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { bucketId = "" } = useParams();
  const itemRef = useRef<HTMLDivElement>(null);
  const { prefix } = useAppSelector(state => state.bucketObjects);

  const folders = folder.folders ?? [];
  const {
    isOpen = false,
    isLoading = false,
    prefix: folderPrefix,
  } = folder;

  const isSelected = folderPrefix === prefix;
  const sourceRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  useTooltipVisibility(sourceRef, targetRef);

  const onFolderClick = (folder: BucketFolder) => {
    dispatch(loadBucketObjects({ storageService, bucketId, prefix: folder.prefix }));
    navigate(`?prefix=${folder.prefix}`);
  };

  const handleExpandClick = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isOpen) {
      onFolderClick(folder);
      return;
    }

    dispatch(closeFolder(folder));
  };

  return (
    <div className="item-objects-tree">
      <div
        ref={itemRef}
        className="item-objects-tree__item"
        style={isSelected ? { backgroundColor: "var(--ui-color-bg-1-selected)" } : {}}
        onClick={() => onFolderClick(folder)}
      >
        <div
          className="item-objects-tree__arrow"
          onClick={(e) => handleExpandClick(e)}
          style={{
            transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)",
            // TODO у конечных папок не должно быть стрелок, там нечему раскрываться (нет подпапок).
            // folder.folders при инициализации === []
            // opacity: folders.length ? 1 : 0,
            // pointerEvents: folders.length ? 'auto': 'none'
          }}
        >
          <IconArrowDown view="primary" size="s" />
        </div>
        <div className="item-objects-tree__icon">
          {isLoading
            ? <Loader size="xs" type="circle" />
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
      {folders.map((t, i) => {
        return (
          <div
            className="item-objects-tree__subtree"
            key={i}
            style={isOpen ? { display: "block" } : { display: "none" }}
          >
            <BucketObjectsTreeNode folder={t} />
          </div>
        );
      })}
    </div>
  );
};
