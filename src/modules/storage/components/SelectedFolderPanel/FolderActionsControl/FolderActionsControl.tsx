import { IconRing } from "@consta/icons/IconRing";
import { UIButton } from "@UIKit";
import { FC, useState } from "react";
import { useTranslation } from "react-i18next";
import "./FolderActionsControl.scss";
import { SubscribesDialog } from "@storage/services/modals/components/subcribesDialog/subcribesDialog";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { IconEdit } from "@consta/icons/IconEdit";
import { GlobalModalService } from "@share/services";
import { storageService } from "@storage/services";
import { useBucketName } from "@storage/hooks/useBucket";
import { useAppDispatch } from "@storage/slices/store";
import { renameFolder } from "@storage/slices/bucketObjects/bucketObjects-action";
import { runControlAction } from "@storage/states/exploreState.service";
import { ControlAction } from "@storage/states/model";
import { useSettings } from "@storage/context/SettingsContext";
import { useUserActions } from "@storage/hooks/useUserActions";
import { ModalContainer } from "../../../../../share/services/modals/components/modalContainer";

interface IFolderActionsControl {
  folder: BucketFolder;
}

export const FolderActionsControl: FC<IFolderActionsControl> = ({ folder }) => {
  const dispatch = useAppDispatch();
  const bucketName = useBucketName();
  const { t } = useTranslation();
  const userActions = useUserActions(folder.prefix);

  const { withNotifications } = useSettings();
  const [isModalActive, setIsModalActive] = useState<boolean>(false);

  const showSubscribes = () => {
    setIsModalActive(true);
  };

  const onConfirmHandler = (value: string) => {
    dispatch(renameFolder({
      folderId: folder.id,
      bucketName,
      storageService,
      newFolderName: value,
    }));

    runControlAction(ControlAction.CloseSelectFolder);
  };

  const renameHandler = () => {
    GlobalModalService.showInputDialog({
      title: t("buttons.renameFolder"),
      subTitle: folder.prefix,
      onConfirm: onConfirmHandler,
      placeholder: t("buttons.newNameFolder"),
      defaultValue: folder.name,
      confirmText: t("buttons.rename"),
    });
  };

  return (
    <>
      <ul className={"folder-actions-control"}>
        {userActions.editFolder && <li className="folder-actions-control__item">
          <UIButton
            label={t("buttons.rename")}
            onClick={renameHandler}
            iconLeft={IconEdit}
            iconSize="s"
            customVariant="gray"
            width="full"
          />
        </li>}
        {withNotifications && <li className="folder-actions-control__item">
          <UIButton
            label={t("buttons.subscribe")}
            onClick={() => showSubscribes()}
            iconLeft={IconRing}
            iconSize="s"
            customVariant="gray"
            width="full"
          />
        </li>}
      </ul>

      {isModalActive && withNotifications && (
        <ModalContainer>
          <SubscribesDialog object={folder} onClose={() => { setIsModalActive(false); }}></SubscribesDialog>
        </ModalContainer>
      )}
    </>
  );
};