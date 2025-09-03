import { loadNextPage, send, toggleNotificationPanel } from "@storage/slices/notifications/notifications-action";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { UISidebar, UIText } from "@UIKit";
import { FC, RefObject, useCallback, useEffect } from "react";
import "./NotificationPanel.scss";
import { createClassName } from "@share/helpers/styles.helper";
import { Button } from "@consta/uikit/Button";
import { IconAllDone } from "@consta/icons/IconAllDone";
import { IconSettings } from "@consta/icons/IconSettings";
import { getLastNotification, getNotificationsMesssages } from "@storage/slices/notifications/notifications-slice";
import { Notification, NotificationMessage } from "@storage/slices/notifications/notifications-types";
import { getShortDateTimeDisplayFormat } from "@share/helpers";
import { useScrollToBottom } from "@storage/hooks/useScrollToBottom";
import { Link } from "react-router";

interface NotificationPanelProps {
  anchorRef?: RefObject<HTMLElement>
}

const cssRootName = "notification-panel";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const NotificationPanel: FC<NotificationPanelProps> = ({ anchorRef }) => {
  const dispatch = useAppDispatch();

  const { showNotificationPanel } = useAppSelector(state => state.notifications);
  const { totalUnseen, pageLimit, isPageLoading, isLastPage } = useAppSelector(state => state.notifications.notifications);
  const notifications: NotificationMessage[] = useAppSelector(getNotificationsMesssages);
  const lastNotification: Notification | undefined = useAppSelector(getLastNotification);

  const onClose = () => {
    dispatch(toggleNotificationPanel(false));
  };

  const unseenClickHandler = (message: NotificationMessage) => {
    dispatch(send(JSON.stringify({
      type: "seen",
      ids: [message.id],
    })));
  };

  const markAsSeenAll = useCallback(() => {
    if (!lastNotification) return;
    
    dispatch(send(JSON.stringify({
      type: "seen",
      lastSeenDate: lastNotification.eventLog.createdAtSource,
    })));
  }, [dispatch, lastNotification]);

  const bottomRef = useScrollToBottom(() => {
    if (!isPageLoading && !isLastPage) {
      dispatch(loadNextPage());
    }
  });

  useEffect(() => {
    dispatch(send(JSON.stringify({
      type: "query",
      orderBy: "eventLog.createdAtSource desc",
      limit: pageLimit,
      offset: 0,
    })));
  }, [dispatch, pageLimit]);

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
            <div className={cn("item", "description")}>{item.messageHtml}</div>
            {item.createdAt && <UIText view="primary" size="xs">
              {getShortDateTimeDisplayFormat(item.createdAt)}
            </UIText>}
          </li>
        ))}
        <li ref={bottomRef} className={cn("bottom-trigger")}></li>
      </ul>
      <Link to="/notifications" className={`${cn("all-notifications")} Button Button_size_s Button_view_ghost Button_width_full Button_form_round MixFocus ui-button`}>Все уведомления</Link>
    </UISidebar>
  );
};