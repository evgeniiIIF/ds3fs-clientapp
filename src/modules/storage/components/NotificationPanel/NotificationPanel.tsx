import { send, toggleNotificationPanel } from "@storage/slices/notifications/notifications-action";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { UIButton, UISidebar, UIText } from "@UIKit";
import { FC, RefObject, useEffect } from "react";
import "./NotificationPanel.scss";
import { createClassName } from "@share/helpers/styles.helper";
import { Button } from "@consta/uikit/Button";
import { IconAllDone } from "@consta/icons/IconAllDone";
import { IconSettings } from "@consta/icons/IconSettings";
import { getNotificationsMesssages } from "@storage/slices/notifications/notifications-slice";
import { NotificationMessage } from "@storage/slices/notifications/notifications-types";
import { getShortDateTimeDisplayFormat } from "@share/helpers";

interface NotificationPanelProps {
  anchorRef?: RefObject<HTMLElement>
}

const cssRootName = "notification-panel";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const NotificationPanel: FC<NotificationPanelProps> = ({ anchorRef }) => {
  const dispatch = useAppDispatch();

  const { showNotificationPanel, totalUnseen } = useAppSelector(state => state.notifications);
  const notifications: NotificationMessage[] = useAppSelector(getNotificationsMesssages);

  const onClose = () => {
    dispatch(toggleNotificationPanel(false));
  };

  const unseenClickHandler = (message: NotificationMessage) => {
    dispatch(send(JSON.stringify({
      type: "seen",
      ids: [message.id],
    })));
  };

  const markAsSeenAll = () => {
    const notificationsIds = notifications
      .map(notification => notification.seen === false && notification.id)
      .filter(Boolean);
    dispatch(send(JSON.stringify({
      type: "seen",
      ids: notificationsIds,
    })));
  };

  useEffect(() => {
    dispatch(send(JSON.stringify({
      type: "query",
      orderBy: "eventLog.createdAtSource desc",
      limit: 10,
      offset: 0,
    })));
  }, [dispatch]);

  return (
    <UISidebar
      isOpen={showNotificationPanel}
      size="m"
      hasOverlay={false}
      onClose={onClose}
      className={cn()}
      anchorRef={anchorRef}
    >
      <div className={cn("title")}>
        <UIText size="l" view="normal">Уведомления</UIText>
        <span className={cn("counter")}>{totalUnseen}</span>
      </div>

      <div className={cn("actions")}>
        <Button
          label={"Прочитать все"}
          iconLeft={IconAllDone}
          view="clear"
          className={cn("actions", "read-all")}
          onClick={markAsSeenAll}
        />
        <Button
          label="Настройки уведомлений"
          onlyIcon={true}
          iconLeft={IconSettings}
          view="clear"
          size="s"
        />
      </div>

      <ul className={cn("list")}>
        {notifications.map((item, key) => (
          <li className={cn("item")} key={key}>
            <UIText view="normal" size="m" className={cn("item", "title")} weight={!item.seen ? "semibold" : undefined}>
              {!item.seen && <span className={cn("item", "unseen")} onClick={() => { unseenClickHandler(item); }}></span>}
              {item.messageTitlePlain}
            </UIText>
            <UIText view="primary" size="s" className={cn("item", "description")}>{item.message}</UIText>
            {item.createdAt && <UIText view="primary" size="xs">
              {getShortDateTimeDisplayFormat(item.createdAt)}
            </UIText>}
          </li>
        ))}
      </ul>

      <UIButton
        label={"Все уведомления"}
        width="full"
        className={cn("all-notifications")}
      />
    </UISidebar>
  );
};