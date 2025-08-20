import { FC, useCallback, useEffect } from "react";
import "./NotificationsObjects.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { getNotifications } from "@storage/slices/notifications/notifications-slice";
import { NotificationObject } from "@storage/slices/notifications/notifications-types";
import { getEvents, getSubscriptions } from "@storage/slices/notifications/notifications-action";
import i18next from "i18next";
import { Table, TableColumn } from "@consta/uikit/Table";
import { getShortDateTimeDisplayFormat } from "@share/helpers";
import { Filters } from "@consta/uikit/__internal__/src/components/Table/filtering";
import { getEventLabelById } from "@storage/slices/notifications/notification-helper";
import { UILoader } from "@UIKit";

interface Row extends Omit<NotificationObject, "id"> {
  id: string;
}

const columns: TableColumn<Row>[] = [
  {
    title: "Сообщение",
    accessor: "message",
  },
  {
    title: "Тип",
    accessor: "type",
  },
  {
    title: "Автор",
    accessor: "author",
  },
  {
    title: "Дата",
    accessor: "date",
  },
];

export const NotificationsObjects: FC = () => {
  const dispatch = useAppDispatch();

  const notifications: NotificationObject[] = useAppSelector((state) => getNotifications(state, i18next.language));
  const { events } = useAppSelector(state => state.notifications);

  const getRows = useCallback((): Row[] => {
    return notifications.map(n => ({
      ...n,
      id: n.id.toString(),
      date: getShortDateTimeDisplayFormat(n.date)
    }));
  }, [notifications]);

  const getFilters = useCallback((): Filters<Row> => {
    const typeFilters: Filters<Row> = events.items.map(e => {
      const label = getEventLabelById(events.items, i18next.language, e.id);
      return {
        id: `event-${e.id}`,
        name: label,
        field: "type",
        filterer: (value: string) => {
          return value === label;
        }
      };
    });

    return [
      ...typeFilters,
    ];
  }, [events.items]);

  useEffect(() => {
    dispatch(getEvents());
    dispatch(getSubscriptions());
  }, [dispatch]);

  return (
    <div className="notifications-objects">
      <Table
        rows={getRows()}
        columns={columns}
        isResizable={true}
        stickyHeader={true}
        filters={getFilters()}
        emptyRowsPlaceholder={events.isLoading ? <UILoader /> : "Нет уведомлений"}
      />
    </div>
  );
};
