import { IconRing } from "@consta/icons/IconRing";
import { IconWatchFilled } from "@consta/icons/IconWatchFilled";
import { UIButton } from "@UIKit";
import { FC, useState } from "react";
import "./FolderActionsControl.scss";
import { SubscribesDialog } from "@storage/services/modals/components/subcribesDialog/subcribesDialog";
import { ModalContainer } from "../../../../../share/services/modals/components/modalContainer";

export const FolderActionsControl: FC = () => {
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

      {isModalActive && (
        <ModalContainer>
          <SubscribesDialog resolve={() => { setIsModalActive(false); }}></SubscribesDialog>
        </ModalContainer>
      )}
    </>
  );
};