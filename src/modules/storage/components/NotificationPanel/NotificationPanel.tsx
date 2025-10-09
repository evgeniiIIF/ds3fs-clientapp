import { UIText, UITooltip } from "@UIKit";
import { FC, RefObject, useCallback, useEffect, useRef } from "react";
import "./NotificationPanel.scss";
import { createClassName } from "@share/helpers/styles.helper";
import { Button } from "@consta/uikit/Button";
import { IconAllDone } from "@consta/icons/IconAllDone";
import { IconSettings } from "@consta/icons/IconSettings";
import { getShortDateTimeDisplayFormat } from "@share/helpers";
import { useScrollToBottom } from "@storage/hooks/useScrollToBottom";
import { Link } from "react-router";
import { getItems, getNotificationsMesssages, loadNextPage, setAsSeen, setAsSeenAll, toggleNotificationPanel, useNotificationDispatch, useNotificationSelector } from "@djem-solutions/dzyn";
import { HTMLRenderer } from "../HTMLRenderer/HTMLRenderer";

interface NotificationPanelProps {
  anchorRef?: RefObject<HTMLElement>
}

const cssRootName = "notification-panel";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const NotificationPanel: FC<NotificationPanelProps> = ({ anchorRef }) => {
  const dispatch = useNotificationDispatch();

  const ref = useRef<HTMLDivElement | null>(null);

  const { showNotificationPanel } = useNotificationSelector(state => state.notifications);
  const { totalUnseen, pageLimit, isPageLoading, isLastPage } = useNotificationSelector(state => state.notifications.notifications);
  const notifications = useNotificationSelector(getNotificationsMesssages);

  const onClose = () => {
    dispatch(toggleNotificationPanel(false));
  };

  const unseenClickHandler = (messageId: number) => {
    dispatch(setAsSeen([messageId]));
  };

  const markAsSeenAll = useCallback(() => {
    dispatch(setAsSeenAll());
  }, [dispatch]);

  const bottomRef = useScrollToBottom(() => {
    if (!isPageLoading && !isLastPage) {
      dispatch(loadNextPage());
    }
  });

  useEffect(() => {
    dispatch(getItems({
      orderBy: "eventLog.createdAtSource desc",
      limit: pageLimit,
      offset: 0,
    }));
  }, [dispatch, pageLimit]);

  const getMaxHeight = useCallback(() => {
    if (!ref.current || !showNotificationPanel) return;
    const rect = ref.current.getBoundingClientRect();
    const mh = window.innerHeight - rect.top;
    return mh;
  }, [ref, showNotificationPanel]);

  return (
    <UITooltip
      isOpen={showNotificationPanel}
      size="l"
      className={cn()}
      anchorRef={anchorRef}
      onClickOutside={onClose}
      direction="downRight"
    >
      <div className={cn("content")} ref={ref} style={{ maxHeight: getMaxHeight() }}>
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
                {!item.seen && <span className={cn("item", "unseen")} onClick={() => { unseenClickHandler(item.id); }}></span>}
                {item.messageTitlePlain}
              </UIText>
              <div className={cn("item", "description")}>{<HTMLRenderer html={item.messageHtml as string} />}</div>
              {item.createdAt && <UIText view="primary" size="xs">
                {getShortDateTimeDisplayFormat(item.createdAt)}
              </UIText>}
            </li>
          ))}
          <li ref={bottomRef} className={cn("bottom-trigger")}></li>
        </ul>
        <Link to="/notifications" className={`${cn("all-notifications")} Button Button_size_s Button_view_ghost Button_width_full Button_form_round MixFocus ui-button`}>Все уведомления</Link>
      </div>
    </UITooltip>
  );
};