import { IconRing } from "@consta/icons/IconRing";
import { IconWatchFilled } from "@consta/icons/IconWatchFilled";
import { UIButton } from "@UIKit";
import { FC } from "react";
import "./FolderActionsControl.scss";
import { StorageModalService } from "@storage/services/modals/storageModal.service";

export const FolderActionsControl: FC = () => {
  const showSubscribes = () => {
    StorageModalService.showSubscribesDialog();
  };

  return (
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
      <li className="folder-actions-control__item">
        <UIButton
          label={"Подписка"}
          onClick={() => showSubscribes()}
          iconLeft={IconRing}
          iconSize="s"
          customVariant="gray"
          width="full"
        />
      </li>
    </ul>
  );
};