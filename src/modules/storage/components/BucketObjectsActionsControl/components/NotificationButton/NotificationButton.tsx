import { IconRing } from "@consta/icons/IconRing";
import { UIIconButton } from "@UIKit";
import { FC, useEffect, useRef, useState } from "react";
import "./NotificationButton.scss";
import { NotificationPanel } from "@storage/components/NotificationPanel/NotificationPanel";
import { getItems, hasUnseen, toggleNotificationPanel, useNotificationDispatch, useNotificationSelector } from "@djem-solutions/dzyn";

export type IFilesUploadButtonProps = object;

export const NotificationButton: FC<IFilesUploadButtonProps> = () => {
  const dispatch = useNotificationDispatch();
  const anchorRef = useRef<HTMLDivElement>(null);

  const { isConnected, showNotificationPanel } = useNotificationSelector(state => state.notifications);
  const { pageLimit } = useNotificationSelector(state => state.notifications.notifications);
  const hasNotification = useNotificationSelector(hasUnseen);

  /**
   * TODO:
   * Переделать hasImportantNotification на Redux
   */
  const [hasImportantNotification] = useState<boolean>(false); // на будущее, при наличии маркера важных уведомлений

  const handleClick = () => {
    dispatch(toggleNotificationPanel(!showNotificationPanel));
  };

  useEffect(() => {
    if (isConnected) {
      dispatch(getItems({
        limit: pageLimit,
        offset: 0,
        orderBy: "eventLog.createdAtSource desc",
      }));
    };
  }, [isConnected, dispatch, pageLimit]);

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
