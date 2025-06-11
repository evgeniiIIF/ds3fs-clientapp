import { FC } from "react";
import { BucketObjectsTreeNode } from "@storage/components";
import { useAppSelector } from "@storage/slices/store";
import { BucketFolder, getFolders } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { exploreStateService } from "@storage/states/exploreState.service";
import { IconDataNull } from "@consta/icons/IconDataNull";
import { Text } from "@consta/uikit/Text";
import { Loader } from "@consta/uikit/Loader";
import { IconPanelLeft } from "@consta/icons/IconPanelLeft";
import { UIButton } from "@UIKit";
import { useObservable } from "@share/hooks";
import { useNavigate, useParams } from "react-router";
import "./BucketObjectsTreeControl.scss";
import { HeaderLogo } from "../Layout/HeaderLogo";

export interface IBucketObjectsTreeControlProps {
  isBucketTreeInitialized: boolean;
  toggleShowMd: (state: boolean) => void;
}

export const BucketObjectsTreeControl: FC<IBucketObjectsTreeControlProps> = ({
  isBucketTreeInitialized,
  toggleShowMd,
}) => {
  const navigate = useNavigate();
  const { bucketId } = useParams();
  const folders: BucketFolder[] = useAppSelector(getFolders);
  const { isRequestRunning } = useAppSelector(state => state.bucketObjects);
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
        <div className="bucket-objects-tree__top-controls" onClick={() => navigate("?")}>
          <div className="bucket-objects-tree__top-control">
            <IconDataNull size="s" view="ghost" />
            <Text view="primary" size="s" weight="regular">{bucketId}</Text>
            {bucketIsVersioning && <Text size="xs" view="primary" style={{ opacity: "0.5" }}>(v)</Text>}
          </div>
          <div className="bucket-objects-tree__top-control">
            {/* <Text view="primary" size="s" weight="regular">Все</Text>
            <IconBento size="m" view="ghost" /> */}
          </div>
        </div>
      </div>
      <div className="bucket-objects-tree__items js-scroll-container">
        {!isBucketTreeInitialized || isRequestRunning ? (
          <div className="bucket-objects-tree__items-loader">
            <Loader />
          </div>
        ) : (
          folders.map((t, i) => {
            return (
              <div key={i} className="bucket-objects-tree__item">
                <BucketObjectsTreeNode folder={t} />
              </div>
            );
          })
        )}
        {isBucketTreeInitialized && folders.length === 0 && !isRequestRunning && (
          <div className="bucket-objects-tree__items-loader">Папок нет</div>
        )}
      </div>
    </div>
  );
};
