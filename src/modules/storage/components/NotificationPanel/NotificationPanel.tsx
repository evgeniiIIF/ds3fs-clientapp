import { toggleNotificationPanel } from "@storage/slices/notifications/notifications-action";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { UIButton, UISidebar, UIText } from "@UIKit";
import { FC, RefObject } from "react";
import "./NotificationPanel.scss";
import { createClassName } from "@share/helpers/styles.helper";
import { Button } from "@consta/uikit/Button";
import { IconAllDone } from "@consta/icons/IconAllDone";
import { IconSettings } from "@consta/icons/IconSettings";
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

  const onClose = () => {
    dispatch(toggleNotificationPanel(false));
  };

  const dataTest = new Array(30).fill(0);

  return (
    <UISidebar
      isOpen={showNotificationPanel}
      size="m"
      hasOverlay={false}
      onClose={onClose}
      className={cn()}
      anchorRef={anchorRef}
    >
      <UIText size="l" view="normal" className={cn("title")}>Уведомления</UIText>
      <span className={cn("counter")}>0</span>

      <Button
        label={"Прочитать все"}
        iconLeft={IconAllDone}
        view="clear"
        className={cn("read-all")}
      />

      <Button
        label="Настройки уведомлений"
        onlyIcon={true}
        iconLeft={IconSettings}
        view="clear"
        size="s"
      />

      <ul className={cn("list")}>
        {dataTest.map((item, key) => (
          <li className={cn("item")} key={key}>
            <UIText view="normal" size="m" className={cn("item", "title")}>Добавлен файл</UIText>
            <UIText view="primary" size="s" className={cn("item", "description")}>Добавлен файл <Link to={"#"}>2024 Руководство по фирменному стилю.mp4</Link></UIText>
            <UIText view="primary" size="xs">Сегодня, 16:30</UIText>
          </li>
        ))}
      </ul>

      <UIButton
        label={"Все уведомления"}
        width="full"
      />
    </UISidebar>
  );
};