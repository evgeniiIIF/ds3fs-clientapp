import { FC, useCallback, useEffect, useRef, useState } from "react";
import "./NotificationsObjects.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { getNotifications } from "@storage/slices/notifications/notifications-slice";
import { Notification, NotificationFilterCondition, NotificationFilterValue, NotificationMessage, NotificationObject } from "@storage/slices/notifications/notifications-types";
import { deleteFilters, getEvents, getSubscriptions, loadNextPage, send, updateFilters } from "@storage/slices/notifications/notifications-action";
import i18next from "i18next";
import { Table, TableColumn, TableProps, TableTextFilter } from "@consta/uikit/Table";
import { getEndDayDate, getShortDateTimeDisplayFormat } from "@share/helpers";
import { FilterComponentProps, Filters, onSortBy, SelectedFilters } from "@consta/uikit/__internal__/src/components/Table/filtering";
import { getEventLabelById } from "@storage/slices/notifications/notification-helper";
import { UILoader, TableSearchFilter, TableDateFilter, TableSearchFilterProps, TableDateFilterProps } from "@UIKit";
import { GlobalModalService } from "@share/services";
import { DateRange } from "@activityLog/components/CombinedDateSelector/CombinedDateSelector";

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
    renderCell: ({ author }) => (
      <div onClick={() => GlobalModalService.showUserInfoDialog(author.id)} className="notifications-objects__cell--author">{author.name}</div>
    ),
    width: 200,
  },
  {
    title: "Дата",
    accessor: "date",
    sortable: true,
    withoutPadding: true,
    renderCell: ({ date }) => getShortDateTimeDisplayFormat(date),
    align: "right",
    width: 200,
  },
];

const pageLimit = 25;

export const NotificationsObjects: FC = () => {
  const dispatch = useAppDispatch();

  const notifications: NotificationObject[] = useAppSelector((state) => getNotifications(state, i18next.language));
  const { page, isPageLoading, isLastPage, filters } = useAppSelector(state => state.notifications.notifications);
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
      unseenClickHandler
    };
  }), [notifications, unseenClickHandler]);

  const getFilterSettings = useCallback((
    accessor?: string,
    value?: NotificationFilterValue<string | DateRange> | NotificationFilterValue[]
  ): {
    component?: FC<FilterComponentProps> | FC<TableSearchFilterProps> | FC<TableDateFilterProps>;
    props?: object;
    filterer?: () => boolean;
    filterKey?: string;
    condition?: NotificationFilterCondition;
  } => {
    switch (accessor) {
      case "message": {
        return {
          component: TableSearchFilter,
          props: {
            placeholder: "Сообщение"
          },
          filterer: () => true,
          filterKey: "messages",
          condition: value && {
            op: "like",
            value: `%${(value as NotificationFilterValue).value}%`,
          },
        };
      }

      case "event": {
        return {
          component: TableTextFilter,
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
          filterer: () => true,
          filterKey: "event.id",
          condition: Array.isArray(value) ? {
            op: "in",
            value: value.map((v: NotificationFilterValue) => v.id ?? v.name),
          } : undefined,
        };
      }

      case "author": {
        return {
          component: TableSearchFilter,
          props: {
            placeholder: "Автор"
          },
          filterer: () => true,
          filterKey: "eventLog.changes.values.updatedByUserName.after",
          condition: value && {
            op: "like",
            value: `%${(value as NotificationFilterValue).value}%`,
          },
        };
      }

      case "date": {
        const date = value && (value as NotificationFilterValue<DateRange>).value;
        const startDate = !date?.startDate ? new Date(0).toISOString() : date.startDate.toISOString();
        const endDate = !date?.endDate ? getEndDayDate(new Date()).toISOString() : date.endDate.toISOString();

        return {
          component: TableDateFilter,
          filterer: () => true,
          filterKey: "eventLog.createdAtSource",
          condition: date && {
            op: "between",
            value: [startDate, endDate],
          },
        };
      }

      default: {
        return {
          component: undefined,
          props: undefined,
          filterer: undefined,
        };
      }
    }
  }, [events.items]);

  const getFilters = useCallback(() => columns.map(col => {
    const { component, props, filterer } = getFilterSettings(col.accessor);

    return {
      id: col.accessor,
      name: `${col.title}: `,
      field: col.accessor,
      filterer,
      component: {
        name: component,
        props,
      },
    };
  }) as Filters<Row>, [getFilterSettings]);

  const onFiltersUpdated = (newFilters: SelectedFilters) => {
    const res: { key: string, condition: NotificationFilterCondition }[] = [];
    const removeFilterKeys: string[] = [];

    Object.entries(newFilters).forEach(([key, selectedFilter]) => {
      const { filterKey, condition } = getFilterSettings(key, selectedFilter.value);

      if (!filterKey) return;

      if (!condition) {
        removeFilterKeys.push(filterKey);
        return;
      }

      res.push({ key: filterKey, condition });
    });

    if (removeFilterKeys.length) dispatch(deleteFilters(removeFilterKeys));
    if (res.length) dispatch(updateFilters(res));
  };

  const onSort: onSortBy<Row> = (props) => {
    console.log(props);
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
      filters,
    })));
  }, [dispatch, filters]);

  useEffect(() => {
    setIsLoading(events.isLoading || isPageLoading);
  }, [events.isLoading, isPageLoading]);

  /* Загрузка следующей страницы */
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
