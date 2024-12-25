import { BucketObjectsTreeNode } from "@modules/components";
import { BucketTree, BucketTreeFolder } from "@modules/models";
import { primaryTextProps } from "@share/textProps";
import { UILoader, UIText } from "@UIKit";
import { IconDataNull } from "@consta/icons/IconDataNull";
import { IconBento } from "@consta/icons/IconBento";
import { FC } from "react";
// TODO Необходимо избавится от PNG
import logoWhiteSrc from "../../../../assets/images/logo-white-text.png";
import logoSrc from "../../../../assets/images/logo.png";
import "./BucketObjectsTreeControl.scss";

export interface IBucketObjectsTreeControlProps {
  treeCaption: string;
  bucketTree: BucketTree;
  selectedFolder: BucketTreeFolder | null;
  isLoadingBucketObjectsTree: boolean;
  onFolderClick(folder: BucketTreeFolder | null): void;
}

export const BucketObjectsTreeControl: FC<IBucketObjectsTreeControlProps> = ({
  treeCaption,
  isLoadingBucketObjectsTree,
  bucketTree,
  selectedFolder,
  onFolderClick,
}) => {
  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
  };

  const folders = bucketTree.folders ?? [];

  return (
    <div className="bucket-objects-tree">
      <div className="bucket-objects-tree__top">
        <div className="bucket-objects-tree__top-logo">
          <img
            className="bucket-objects-tree__top-logo-img bucket-objects-tree__top-logo-img--default"
            src={logoSrc}
            alt="logo"
          />
          <img
            className="bucket-objects-tree__top-logo-img bucket-objects-tree__top-logo-img--white"
            src={logoWhiteSrc}
            alt="logo"
          />
        </div>
        <div
          className="bucket-objects-tree__top-controls"
          onClick={() => onFolderClick(null)}
        >
          <div className="bucket-objects-tree__top-control">
            <IconDataNull size="s" view="ghost" />
            <UIText {...primaryTextProps}>{treeCaption}</UIText>
          </div>
          <div className="bucket-objects-tree__top-control">
            <UIText {...primaryTextProps}>Все</UIText>
            <IconBento size="m" view="ghost" />
          </div>
        </div>
      </div>
      <div className="bucket-objects-tree__items js-scroll-container">
        {isLoadingBucketObjectsTree ? (
          <div className="bucket-objects-tree__items-loader">
            <UILoader />
          </div>
        ) : (
          folders.map((t, i) => {
            return (
              <div key={i} className="bucket-objects-tree__item">
                <BucketObjectsTreeNode
                  selectedFolder={selectedFolder}
                  onFolderClick={folderClick}
                  folder={t}
                ></BucketObjectsTreeNode>
              </div>
            );
          })
        )}
        {!isLoadingBucketObjectsTree && folders.length === 0 && (
          <div className="bucket-objects-tree__items-loader">Папок нет</div>
        )}
      </div>
    </div>
  );
};
