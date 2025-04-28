import { FC, useEffect, useState } from "react";
import { BucketObjectsTreeNode } from "@storage/components";
import { BucketTree, BucketTreeFolder } from "@storage/models";
import { IconDataNull } from "@consta/icons/IconDataNull";
import { Text } from "@consta/uikit/Text";
import { Loader } from "@consta/uikit/Loader";
import { IconPanelLeft } from "@consta/icons/IconPanelLeft";
import { UIButton } from "@UIKit";
import { exploreStateService } from "@storage/states/exploreState.service";
import { useObservable } from "@share/hooks";
import { HeaderLogo } from "../Layout/HeaderLogo";
import "./BucketObjectsTreeControl.scss";

export interface IBucketObjectsTreeControlProps {
  treeCaption: string;
  bucketTree: BucketTree;
  selectedFolder: BucketTreeFolder | null;
  isBucketTreeInitialized: boolean;
  onFolderClick(folder: BucketTreeFolder | null): void;
  toggleShowMd: (state: boolean) => void;
}

export const BucketObjectsTreeControl: FC<IBucketObjectsTreeControlProps> = ({
  treeCaption,
  bucketTree,
  selectedFolder,
  isBucketTreeInitialized,
  onFolderClick,
  toggleShowMd,
}) => {
  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
  };

  const folders = bucketTree.folders ?? [];

  const [isReload, setIsReload] = useState<boolean>(false);

  const rootClick = () => {
    setIsReload(true);
    onFolderClick(null);
  };

  useEffect(() => {
    setIsReload(false);
  }, [bucketTree]);

  const bucketIsVersioning = useObservable<boolean | undefined>(exploreStateService.bucketIsVersioning);

  return (
    <div className="bucket-objects-tree">
      <div className="bucket-objects-tree__top">
        <HeaderLogo />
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
            {bucketIsVersioning && <Text size="xs" view="primary" style={{ opacity: "0.5" }}>(v)</Text>}
          </div>
          <div className="bucket-objects-tree__top-control">
            {/* <Text view="primary" size="s" weight="regular">Все</Text>
            <IconBento size="m" view="ghost" /> */}
          </div>
        </div>
      </div>
      <div className="bucket-objects-tree__items js-scroll-container">
        {!isBucketTreeInitialized || isReload ? (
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
        {isBucketTreeInitialized && folders.length === 0 && !isReload && (
          <div className="bucket-objects-tree__items-loader">Папок нет</div>
        )}
      </div>
    </div>
  );
};
