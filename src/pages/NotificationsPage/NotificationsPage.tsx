import { IconRing } from "@consta/icons/IconRing";
import { IconTeam } from "@consta/icons/IconTeam";
import { IconUser } from "@consta/icons/IconUser";
import { SplitPanel } from "@core/layout";
import { HeaderLogo } from "@storage/components/Layout/HeaderLogo";
import { UIButton } from "@UIKit";
import { useEffect, useState } from "react";
import "./NotificationsPage.scss";
import { BreadcrumbsPanelControl } from "@storage/components";
import { NotificationsActionControl } from "@storage/components/NotificationsActionControl/NotificationsActionControl";
import { NotificationsObjects } from "@storage/components/NotificationsObjects/NotificationsObjects";
import { useNotificationDispatch, useNotificationSelector, getItems } from "@djem-solutions/dzyn";

const cssRootName = "notifications-page";
const cn = (cls?: string, ext?: string) => {
  return `${cssRootName}${cls ? `__${cls}` : ""}${ext ? `--${ext}` : ""}`;
};

export const NotificationsPage = () => {
  const dispatch = useNotificationDispatch();

  const { isConnected } = useNotificationSelector(state => state.notifications);
  const { pageLimit } = useNotificationSelector(state => state.notifications.notifications);

  const [isShowMd, setIsShowMd] = useState<boolean>(false);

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
    <div className={cn()}>
      <SplitPanel isShowMd={isShowMd} toggleShowMd={setIsShowMd}>
        <div className={cn("sidebar")}>
          <HeaderLogo />
          <div className={cn("menu")}>
            <UIButton
              label="Пользователи"
              view="clear"
              iconLeft={IconUser}
              iconSize="s"
              width="full"
              className={cn("menu", "item")}
            />
            <UIButton
              label="Группы"
              view="clear"
              iconLeft={IconTeam}
              iconSize="s"
              width="full"
              className={cn("menu", "item")}
            />
            <UIButton
              label="Уведомления"
              view="clear"
              iconLeft={IconRing}
              iconSize="s"
              width="full"
              className={cn("menu", "item")}
            />
          </div>
        </div>
        <div className={cn("main")}>
          <BreadcrumbsPanelControl />
          <NotificationsActionControl />
          <NotificationsObjects />
        </div>
      </SplitPanel>
    </div>
  );
};