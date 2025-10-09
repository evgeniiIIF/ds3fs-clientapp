import { IconRing } from "@consta/icons/IconRing";
import { IconWatchFilled } from "@consta/icons/IconWatchFilled";
import { UIButton } from "@UIKit";
import { FC, useState } from "react";
import "./FolderActionsControl.scss";
import { SubscribesDialog } from "@storage/services/modals/components/subcribesDialog/subcribesDialog";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { isNotification } from "@storage/helper/ui.helper";
import { ModalContainer } from "../../../../../share/services/modals/components/modalContainer";

interface IFolderActionsControl {
  folder: BucketFolder;
}

export const FolderActionsControl: FC<IFolderActionsControl> = ({ folder }) => {
  const [isModalActive, setIsModalActive] = useState<boolean>(false);

  const showSubscribes = () => {
    setIsModalActive(true);
  };

  return (
    <>
      <ul className={"folder-actions-control"}>
        <li className="folder-actions-control__item">
          <UIButton
            label={"История действий"}
            onClick={() => { }}
            iconLeft={IconWatchFilled}
            customVariant="gray"
            width="full"
          />
        </li>
        {isNotification() && <li className="folder-actions-control__item">
          <UIButton
            label={"Подписка"}
            onClick={() => showSubscribes()}
            iconLeft={IconRing}
            iconSize="s"
            customVariant="gray"
            width="full"
          />
        </li>}
      </ul>

      {isModalActive && isNotification() && (
        <ModalContainer>
          <SubscribesDialog object={folder} onClose={() => { setIsModalActive(false); }}></SubscribesDialog>
        </ModalContainer>
      )}
    </>
  );
};