import { FC, useCallback, useEffect, useRef, useState } from "react";
import "./NotificationsObjects.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { getNotifications } from "@storage/slices/notifications/notifications-slice";
import { Notification, NotificationMessage, NotificationObject } from "@storage/slices/notifications/notifications-types";
import { getEvents, getSubscriptions, loadNextPage, send } from "@storage/slices/notifications/notifications-action";
import i18next from "i18next";
import { Table, TableColumn, TableProps, TableTextFilter } from "@consta/uikit/Table";
import { getShortDateTimeDisplayFormat } from "@share/helpers";
import { Filters } from "@consta/uikit/__internal__/src/components/Table/filtering";
import { getEventLabelById, isValidKey } from "@storage/slices/notifications/notification-helper";
import { UILoader } from "@UIKit";

interface Row extends Omit<NotificationObject, "id"> {
  id: string;
  unseenClickHandler: (notificationId: Notification["id"]) => void;
}

type AdditionalClassNameProps = Parameters<NonNullable<TableProps<Row>["getAdditionalClassName"]>>[0];

const columns: TableColumn<Row>[] = [
  {
    title: "Сообщение",
    accessor: "message",
    sortable: true,
    withoutPadding: true,
    renderCell: (n) => {
      return (
        <div className="notifications-objects__cell--message">
          {!n.seen && <span className="notifications-objects__unseen" onClick={() => n.unseenClickHandler(+n.id)}></span>}
          {n.message.messageHtml}
        </div>
      );
    },
  },
  {
    title: "Тип",
    accessor: "event",
    sortable: true,
    withoutPadding: true,
    width: 200,
  },
  {
    title: "Автор",
    accessor: "author",
    sortable: true,
    withoutPadding: true,
    width: 200,
  },
  {
    title: "Дата",
    accessor: "date",
    sortable: true,
    withoutPadding: true,
    align: "right",
    width: 200,
  },
];

const pageLimit = 25;

export const NotificationsObjects: FC = () => {
  const dispatch = useAppDispatch();

  const notifications: NotificationObject[] = useAppSelector((state) => getNotifications(state, i18next.language));
  const { page, isPageLoading, isLastPage } = useAppSelector(state => state.notifications.notifications);
  const { events } = useAppSelector(state => state.notifications);

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const tableRef = useRef<HTMLDivElement | null>(null);

  const unseenClickHandler = useCallback((messageId: NotificationMessage["id"]) => {
    dispatch(send(JSON.stringify({
      type: "seen",
      ids: [messageId],
    })));
  }, [dispatch]);

  const getRows = useCallback((): Row[] => notifications.map(n => {
    return {
      ...n,
      id: n.id.toString(),
      event: n.event,
      date: getShortDateTimeDisplayFormat(n.date),
      unseenClickHandler,
    };
  }), [notifications, unseenClickHandler]);

  const getFilterItems = useCallback((accessor?: string) => {
    switch (accessor) {
      case "event": {
        return events.items.map(e => {
          const label = getEventLabelById(events.items, i18next.language, e.id);
          return {
            id: e.id,
            name: label,
            value: label,
          };
        });
      }
      case "date": {
        return notifications.map(n => {
          const label = getShortDateTimeDisplayFormat(n["date"]);
          return {
            id: n.id,
            name: label,
            value: label,
          };
        });
      }

      default: {
        return notifications.map(n => {
          if (!accessor || !isValidKey(n, accessor)) throw new Error("Invalid accessor");
          const label = n[accessor];
          return {
            id: n.id,
            name: label,
            value: label,
          };
        });
      }
    }
  }, [events.items, notifications]);

  const getFilters = useCallback(() => columns.map(col => ({
    id: col.accessor,
    name: `${col.title}: `,
    field: col.accessor,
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
        items: getFilterItems(col.accessor),
      },
    },
  })) as Filters<Row>, [getFilterItems]);

  const onFiltersUpdated = (object: any) => {
    console.log(object);
  };

  const onSort = (object: any) => {
    console.log(object);
  };

  const getAdditionalClassName = ({ row }: AdditionalClassNameProps) => {
    const classes: string[] = [];

    if (!row.seen) classes.push("TableCell__unseen");

    return classes.join(" ");
  };

  /* Конструктор */
  useEffect(() => {
    dispatch(getEvents());
    dispatch(getSubscriptions());
  }, [dispatch]);

  /* Рассчет высоты таблицы */
  useEffect(() => {
    if (!tableRef.current) return;
    const rect = tableRef.current.getBoundingClientRect();
    tableRef.current.style.maxHeight = `${window.innerHeight - rect.top}px`;
  }, []);

  /* Получение|обнолвение уведомлений */
  useEffect(() => {
    dispatch(send(JSON.stringify({
      type: "query",
      orderBy: "eventLog.createdAtSource desc",
      limit: pageLimit,
      offset: 0,
    })));
  }, [dispatch]);

  useEffect(() => {
    setIsLoading(events.isLoading || isPageLoading);
  }, [events.isLoading, isPageLoading]);

  useEffect(() => {
    const currentRef = tableRef.current;
    if (!currentRef) return;

    let requestIsBlocking = false;
    const checkScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = currentRef;
      const breakpointScroll = Math.abs(scrollHeight - scrollTop - clientHeight);
      const isAtEnd = breakpointScroll <= 50 && breakpointScroll > 0;

      if (isAtEnd && !isLoading && !isLastPage && !requestIsBlocking) {
        requestIsBlocking = true;
        dispatch(loadNextPage());
      }
    };

    currentRef.addEventListener("scroll", checkScroll);

    checkScroll();

    return () => {
      currentRef.removeEventListener("scroll", checkScroll);
    };
  }, [dispatch, isLastPage, isLoading]);

  return (
    <Table
      ref={tableRef}
      rows={getRows()}
      columns={columns}
      isResizable={true}
      stickyHeader={true}
      filters={getFilters()}
      onSortBy={onSort}
      onFiltersUpdated={onFiltersUpdated}
      emptyRowsPlaceholder={isLoading ? <UILoader /> : "Нет уведомлений"}
      verticalAlign="center"
      headerVerticalAlign="center"
      getAdditionalClassName={getAdditionalClassName}
      getCellWrap={() => "truncate"}
      lazyLoad={{ maxVisibleRows: page * pageLimit }}
      size="m"
      className="notifications-objects"
    />
  );
};
