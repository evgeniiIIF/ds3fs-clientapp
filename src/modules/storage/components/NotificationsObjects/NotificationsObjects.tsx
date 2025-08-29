import { FC, useCallback, useEffect, useRef, useState } from "react";
import "./NotificationsObjects.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { getNotifications, getSortingValue } from "@storage/slices/notifications/notifications-slice";
import { Notification, NotificationFilterCondition, NotificationFilterValue, NotificationMessage, NotificationObject } from "@storage/slices/notifications/notifications-types";
import { changeSort, clearFilters, clearSort, deleteFilters, getEvents, getSubscriptions, loadNextPage, send, updateFilters } from "@storage/slices/notifications/notifications-action";
import i18next from "i18next";
import { Table, TableColumn, TableProps } from "@consta/uikit/Table";
import { getShortDateTimeDisplayFormat } from "@share/helpers";
import { Filters, onSortBy, SelectedFilters } from "@consta/uikit/__internal__/src/components/Table/filtering";
import { UILoader } from "@UIKit";
import { GlobalModalService } from "@share/services";
import { getEventLabelById } from "@storage/slices/notifications/notification-helper";
import { DateRange } from "@activityLog/components/CombinedDateSelector/CombinedDateSelector";
import { notificationService } from "@storage/services/notification.service";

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
  const { page, isPageLoading, isLastPage, filters, } = useAppSelector(state => state.notifications.notifications);
  const sorting = useAppSelector(getSortingValue);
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

  const getFilterSettings = (accessor?: string, value?: NotificationFilterValue[]) => {
    switch (accessor) {
      case "message": {
        const val = value ? (value as NotificationFilterValue<string>[])[0] : undefined;
        return notificationService.getSearchFilter("messages", val, "Сообщение");
      }

      case "event": {
        const val = value as NotificationFilterValue<string>[];
        return notificationService.getEventsFilter("event.id", events.items.map(e => {
          const label = getEventLabelById(events.items, i18next.language, e.id);
          return {
            id: e.id,
            name: label,
            value: label,
          };
        }), val);
      }

      case "author": {
        const val = value ? (value as NotificationFilterValue<string>[])[0] : undefined;
        return notificationService.getSearchFilter("eventLog.changes.values.updatedByUserName.after", val, "Автор");
      }

      case "date": {
        const val = value ? (value as NotificationFilterValue<DateRange>[])[0] : undefined;
        return notificationService.getDateFilter("eventLog.createdAtSource", val);
      }
    }
  };

  const getFilters = () => {
    return columns.map(col => {
      const filterSettings = getFilterSettings(col.accessor);
      if (!filterSettings) return false;

      const { component, props, filterer } = filterSettings;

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
    }).filter(Boolean) as Filters<Row>;
  };

  const onFiltersUpdated = (newFilters: SelectedFilters) => {
    const res: { key: string, condition: NotificationFilterCondition }[] = [];
    const removeFilterKeys: string[] = [];

    Object.entries(newFilters).forEach(([key, selectedFilter]) => {
      const { value } = selectedFilter;
      const filterValue = !value ? undefined : Array.isArray(selectedFilter.value) ? selectedFilter.value : [selectedFilter.value];

      const filterSettings = getFilterSettings(key, filterValue);
      if (!filterSettings) return;

      const { filterKey, condition } = filterSettings;

      if (!condition) {
        removeFilterKeys.push(filterKey);
        return;
      }

      res.push({ key: filterKey, condition });
    });

    if (removeFilterKeys.length) dispatch(deleteFilters(removeFilterKeys));
    if (res.length) dispatch(updateFilters(res));
  };

  const onSort: onSortBy<Row> = (sorting) => {
    const filterSettings = getFilterSettings(sorting?.sortingBy);
    if (!sorting || !filterSettings) {
      dispatch(clearSort());
      return;
    }

    dispatch(changeSort({ key: filterSettings.filterKey, order: sorting.sortOrder }));
  };

  const getAdditionalClassName = ({ row }: AdditionalClassNameProps) => {
    const classes: string[] = [];

    if (!row.seen) classes.push("TableCell__unseen");

    return classes.join(" ");
  };

  /* Конструктор */
  useEffect(() => {
    alert("mount");
    dispatch(getEvents());
    dispatch(getSubscriptions());
    
    return () => {
      alert("unmount");
      dispatch(clearSort());
      dispatch(clearFilters());
    };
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
      orderBy: sorting,
      limit: pageLimit,
      offset: 0,
      filters,
    })));
  }, [dispatch, filters, sorting]);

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
