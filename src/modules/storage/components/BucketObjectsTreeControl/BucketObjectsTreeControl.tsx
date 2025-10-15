import { FC } from "react";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { getCurrentFolder, getFolders } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { IconDataNull } from "@consta/icons/IconDataNull";
import { Text } from "@consta/uikit/Text";
import { Loader } from "@consta/uikit/Loader";
import { IconPanelLeft } from "@consta/icons/IconPanelLeft";
import { UIButton } from "@UIKit";
import { useNavigate, useParams } from "react-router";
import "./BucketObjectsTreeControl.scss";
import { cancelSearch, closeFolder, openFolder, resetObjects } from "@storage/slices/bucketObjects/bucketObjects-action";
import { useMoveFolder } from "@storage/hooks/useMoveFolder";
import { runControlAction } from "@storage/states/exploreState.service";
import { ControlAction } from "@storage/states/model";
import { HeaderLogo } from "../Layout/HeaderLogo";
import { DndBucketObjectsTreeNode } from "./BucketObjectsTreeNode/DndBucketObjectsTreeNode";

export interface IBucketObjectsTreeControlProps {
  toggleShowMd: (state: boolean) => void;
}

export const BucketObjectsTreeControl: FC<IBucketObjectsTreeControlProps> = ({
  toggleShowMd,
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { bucketId } = useParams();
  const folders: BucketFolder[] = useAppSelector(getFolders);
  const selectedFolder: BucketFolder | null = useAppSelector(getCurrentFolder);
  const { prefix, isRootInit, isVersioning, bucketTree } = useAppSelector(state => state.bucketObjects);
  const { isLoading } = bucketTree;
  const { moveFolderRef, isOver } = useMoveFolder(bucketTree, false);

  const clickBucketHandler = () => {
    runControlAction(ControlAction.FolderClick);
    dispatch(resetObjects());
    navigate("?");
  };

  const clickFolderHandler = (f: BucketFolder) => {
    runControlAction(ControlAction.FolderClick);
    dispatch(cancelSearch());
    dispatch(openFolder({ prefix: f.prefix, isNavigateToPrefix: true }));
    navigate(`?prefix=${f.prefix}`);
  };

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
        <div className={`bucket-objects-tree__top-controls ${isOver ? "is-over" : ""}`} ref={moveFolderRef} onClick={clickBucketHandler}>
          <div className="bucket-objects-tree__top-control">
            {isLoading
              ? <Loader size="s" type="circle" />
              : <IconDataNull size="s" view="ghost" />}
            <Text view="primary" size="s" weight="regular">{bucketId}</Text>
            {isVersioning && <Text size="xs" view="primary" style={{ opacity: "0.5" }}>(v)</Text>}
          </div>
          <div className="bucket-objects-tree__top-control">
            {/* <Text view="primary" size="s" weight="regular">Все</Text>
            <IconBento size="m" view="ghost" /> */}
          </div>
        </div>
      </div>
      <div className="bucket-objects-tree__items js-scroll-container">
        {!isRootInit && isLoading ? (
          <div className="bucket-objects-tree__items-loader">
            <Loader />
          </div>
        ) : (
          folders.map((folder, i) => {
            return (
              <div key={i} className="bucket-objects-tree__item">
                <DndBucketObjectsTreeNode
                  selectedFolder={selectedFolder}
                  folder={folder}
                  onOpen={clickFolderHandler}
                  onClose={(f) => {
                    dispatch(closeFolder(f));
                  }}
                  prefix={prefix}
                />
              </div>
            );
          })
        )}
        {isRootInit && folders.length === 0 && !isLoading && (
          <div className="bucket-objects-tree__items-loader">Папок нет</div>
        )}
      </div>
    </div>
  );
};
