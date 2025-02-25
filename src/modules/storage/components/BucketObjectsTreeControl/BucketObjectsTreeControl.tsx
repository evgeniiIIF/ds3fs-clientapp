import { FC, useEffect, useState } from "react";
import { BucketObjectsTreeNode } from "@storage/components";
import { BucketTree, BucketTreeFolder } from "@storage/models";
import { IconDataNull } from "@consta/icons/IconDataNull";
import { Link } from "react-router-dom";
import { Text } from "@consta/uikit/Text";
import { Loader } from "@consta/uikit/Loader";
import logoWhiteSrc from "../../../../assets/images/logo-white-text.png";
import logoSrc from "../../../../assets/images/logo.png";
import "./BucketObjectsTreeControl.scss";
import { IconPanelLeft } from "@consta/icons/IconPanelLeft";
import { UIButton } from "@UIKit";

export interface IBucketObjectsTreeControlProps {
  treeCaption: string;
  bucketTree: BucketTree;
  selectedFolder: BucketTreeFolder | null;
  onFolderClick(folder: BucketTreeFolder | null): void;
  toggleShowMd: (state: boolean) => void;
}

export const BucketObjectsTreeControl: FC<IBucketObjectsTreeControlProps> = ({
  treeCaption,
  bucketTree,
  selectedFolder,
  onFolderClick,
  toggleShowMd,
}) => {
  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
  };

  const folders = bucketTree.folders ?? [];

  const [isInit, setIsInit] = useState<boolean>(false);
  const [isReload, setIsReload] = useState<boolean>(false);

  const rootClick = () => {
    setIsReload(true);
    onFolderClick(null);
  }

  useEffect(() => {
    setIsReload(false);
    setIsInit(true);
  }, [bucketTree]);

  return (
    <div className="bucket-objects-tree">
      <div className="bucket-objects-tree__top">
        <Link to="/" className="bucket-objects-tree__top-logo">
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
        </Link>
        <UIButton
          iconLeft={IconPanelLeft}
          onClick={() => toggleShowMd(false)}
          view="ghost"
          customVariant="gray"
          className="button-md"
        />
        <div className="bucket-objects-tree__top-controls" onClick={() => rootClick()}>
          <div className="bucket-objects-tree__top-control">
            <IconDataNull size="s" view="ghost" />
            <Text view="primary" size="s" weight="regular">{treeCaption}</Text>
          </div>
          <div className="bucket-objects-tree__top-control">
            {/* <Text view="primary" size="s" weight="regular">Все</Text>
            <IconBento size="m" view="ghost" /> */}
          </div>
        </div>
      </div>
      <div className="bucket-objects-tree__items js-scroll-container">
        {!bucketTree.folders.length || isReload ? (
          <div className="bucket-objects-tree__items-loader">
            <Loader />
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
        {!isReload && folders.length === 0 && !isInit && (
          <div className="bucket-objects-tree__items-loader">Папок нет</div>
        )}
      </div>
    </div>
  );
};
