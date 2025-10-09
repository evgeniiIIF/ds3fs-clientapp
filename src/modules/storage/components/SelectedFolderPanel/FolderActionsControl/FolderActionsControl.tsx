import { IconRing } from "@consta/icons/IconRing";
import { UIButton } from "@UIKit";
import { FC, useState } from "react";
import "./FolderActionsControl.scss";
import { SubscribesDialog } from "@storage/services/modals/components/subcribesDialog/subcribesDialog";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { isNotification } from "@storage/helper/ui.helper";
import { IconEdit } from "@consta/icons/IconEdit";
import { GlobalModalService } from "@share/services";
import { storageService } from "@storage/services";
import { useBucketName } from "@storage/hooks/useBucket";
import { useAppDispatch } from "@storage/slices/store";
import { renameFolderById } from "@storage/slices/bucketObjects/bucketObjects-action";
import { runControlAction } from "@storage/states/exploreState.service";
import { ControlAction } from "@storage/states/model";
import { ModalContainer } from "../../../../../share/services/modals/components/modalContainer";

interface IFolderActionsControl {
  folder: BucketFolder;
}

export const FolderActionsControl: FC<IFolderActionsControl> = ({ folder }) => {
  const dispatch = useAppDispatch();
  const bucketName = useBucketName();
  const [isModalActive, setIsModalActive] = useState<boolean>(false);

  const showSubscribes = () => {
    setIsModalActive(true);
  };

  const onConfirmHandler = (value: string) => {
    dispatch(renameFolderById({
      folderId: folder.id,
      bucketName,
      storageService,
      newFolderName: value,
    }));

    runControlAction(ControlAction.CloseSelectFolder);
  };

  const renameHandler = () => {
    GlobalModalService.showInputDialog({
      title: "Переименовать папку",
      subTitle: folder.prefix,
      onConfirm: onConfirmHandler,
      placeholder: "Новое имя папки",
      defaultValue: folder.name,
    });
  };

  return (
    <>
      <ul className={"folder-actions-control"}>
        {/* <li className="folder-actions-control__item">
          <UIButton
            label={"История действий"}
            onClick={() => { }}
            iconLeft={IconWatchFilled}
            customVariant="gray"
            width="full"
          />
        </li> */}
        <li className="folder-actions-control__item">
          <UIButton
            label={"Переименовать"}
            onClick={renameHandler}
            iconLeft={IconEdit}
            iconSize="s"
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