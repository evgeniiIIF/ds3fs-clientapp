import { FC, useCallback, useEffect } from "react";
import "./NotificationsObjects.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { getNotifications } from "@storage/slices/notifications/notifications-slice";
import { NotificationObject } from "@storage/slices/notifications/notifications-types";
import { getEvents, getSubscriptions } from "@storage/slices/notifications/notifications-action";
import i18next from "i18next";
import { Table, TableColumn, TableTextFilter } from "@consta/uikit/Table";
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
    sortable: true,
  },
  {
    title: "Тип",
    accessor: "event",
    sortable: true,
  },
  {
    title: "Автор",
    accessor: "author",
    sortable: true,
  },
  {
    title: "Дата",
    accessor: "date",
    sortable: true,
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
      event: n.event,
      date: getShortDateTimeDisplayFormat(n.date)
    }));
  }, [notifications]);

  const getFilters = useCallback((): Filters<Row> => {
    const eventsFilters = {
      id: "event",
      name: "Тип: ",
      field: "event",
      filterer: (
        cellValue: string,
        filterValues: Array<{ id: number; value: string; name: string }>,
      ) => {
        return filterValues.some(
          (filterValue) => filterValue && filterValue.value.includes(cellValue),
        );
      },
      component: {
        name: TableTextFilter,
        props: {
          withSearch: true,
          items: events.items.map(e => {
            const label = getEventLabelById(events.items, i18next.language, e.id);
            return {
              id: e.id,
              name: label,
              value: label,
            };
          }),
        },
      },
    };

    return [
      eventsFilters,
    ] as Filters<Row>;
  }, [events.items]);

  const onFiltersUpdated = (object: any) => {
    console.log(object);
  };

  const onSort = (object: any) => {
    console.log(object);
  };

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
        onSortBy={onSort}
        onFiltersUpdated={onFiltersUpdated}
        emptyRowsPlaceholder={events.isLoading ? <UILoader /> : "Нет уведомлений"}
        verticalAlign="center"
      />
    </div>
  );
};
