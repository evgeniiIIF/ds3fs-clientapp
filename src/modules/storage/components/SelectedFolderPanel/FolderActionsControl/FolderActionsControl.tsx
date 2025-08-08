import { IconRing } from "@consta/icons/IconRing";
import { IconWatchFilled } from "@consta/icons/IconWatchFilled";
import { UIButton } from "@UIKit";
import { FC } from "react";
import "./FolderActionsControl.scss";
import { StorageModalService } from "@storage/services/modals/storageModal.service";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { getEventsByCategory } from "@storage/slices/notifications/notifications-slice";
import { NotificationCategory, NotificationEvent } from "@storage/slices/notifications/notifications-types";
import { getEvents } from "@storage/slices/notifications/notifications-action";
import { notificationService } from "@storage/services/notification.service";

export const FolderActionsControl: FC = () => {
  const dispatch = useAppDispatch();

  const events: NotificationEvent[] = useAppSelector(state => getEventsByCategory(state, NotificationCategory.Folder));

  const showSubscribes = async () => {
    await dispatch(getEvents({ notificationService }));
    StorageModalService.showSubscribesDialog([
      {
        id: 1,
        name: "dsa",
        category: NotificationCategory.Folder,
        translations: [],
        placeholders: [],
      },
    ]);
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