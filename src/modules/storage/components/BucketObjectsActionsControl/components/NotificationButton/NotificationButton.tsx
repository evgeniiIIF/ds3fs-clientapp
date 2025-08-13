import { IconRing } from "@consta/icons/IconRing";
import { UIIconButton } from "@UIKit";
import { FC, useRef, useState } from "react";
import "./NotificationButton.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { toggleNotificationPanel } from "@storage/slices/notifications/notifications-action";
import { NotificationPanel } from "@storage/components/NotificationPanel/NotificationPanel";
import { hasUnseen } from "@storage/slices/notifications/notifications-slice";

export type IFilesUploadButtonProps = object;

export const NotificationButton: FC<IFilesUploadButtonProps> = () => {
  const dispatch = useAppDispatch();
  const anchorRef = useRef<HTMLDivElement>(null);

  const { showNotificationPanel } = useAppSelector(state => state.notifications);
  const hasNotification: boolean = useAppSelector(hasUnseen);

  /**
   * TODO:
   * Переделать hasNotification и hasImportantNotification на Redux
   * после получения подписок
   */
  const [hasImportantNotification] = useState<boolean>(false); // на будущее, при наличии маркера важных уведомлений

  const handleClick = () => {
    dispatch(toggleNotificationPanel(!showNotificationPanel));
  };

  return (
    <div className="notification-button" ref={anchorRef}>
      <div className="notification-button__button" onClick={() => handleClick()}>
        <UIIconButton iconLeft={IconRing} />
      </div>
      <div className="notification-button__state">
        {hasNotification && !hasImportantNotification && <div className="success"></div>}
        {hasImportantNotification && <div className="danger"></div>}
      </div>

      {showNotificationPanel && (
        <NotificationPanel anchorRef={anchorRef} />
      )}
    </div>
  );
};
