import { FC } from "react";
import { IconArrowRight } from "@consta/icons/IconArrowRight";
import { IconHome } from "@consta/icons/IconHome";
import { Text } from "@consta/uikit/Text";
import "./NotificationsBreadcrumbs.scss";
import { useNavigate } from "react-router";

export const NotificationsBreadcrumbs: FC = () => {
  const navigate = useNavigate();

  const rootClickHandler = () => {
    navigate("/notifications");
  };

  const separator = <div className="notifications-breadcrumbs__separator">
    <IconArrowRight view="primary" size="xs" />
  </div>;

  return (
    <>
      <div className="notifications-breadcrumbs__home" onClick={rootClickHandler}>
        <IconHome size="s" />
      </div>
      <div className="notifications-breadcrumbs__item">
        {separator}
      </div>
      <div className="notifications-breadcrumbs__item">
        <Text size="s">Уведомления</Text>
      </div>
    </>
  );
};
