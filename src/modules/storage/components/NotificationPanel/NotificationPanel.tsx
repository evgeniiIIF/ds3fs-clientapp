import { toggleNotificationPanel } from "@storage/slices/notifications/notifications-action";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { UISidebar, UIText } from "@UIKit";
import { FC, RefObject } from "react";
import "./NotificationPanel.scss";

interface NotificationPanelProps {
  anchorRef?: RefObject<HTMLElement>
}

export const NotificationPanel: FC<NotificationPanelProps> = ({ anchorRef }) => {
  const dispatch = useAppDispatch();

  const { showNotificationPanel } = useAppSelector(state => state.notifications);

  const onClose = () => {
    dispatch(toggleNotificationPanel(false));
  };

  return (
    <UISidebar
      isOpen={showNotificationPanel}
      size="m"
      hasOverlay={false}
      onClose={onClose}
      className="notification-panel"
      anchorRef={anchorRef}
    >
      <UIText size="l" view="normal">Уведомления</UIText>
    </UISidebar>
  );
};