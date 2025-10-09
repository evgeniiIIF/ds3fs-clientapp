import { FC, useCallback, useEffect, useRef, useState } from "react";
import "./NotificationsObjects.scss";
import { Table, TableColumn, TableProps } from "@consta/uikit/Table";
import { getShortDateTimeDisplayFormat } from "@share/helpers";
import { Filters, onSortBy, SelectedFilters } from "@consta/uikit/__internal__/src/components/Table/filtering";
import { UILoader } from "@UIKit";
import { GlobalModalService } from "@share/services";
import { DateRange } from "@activityLog/components/CombinedDateSelector/CombinedDateSelector";
import { NotificationFilterValue, notificationService } from "@storage/services/notification.service";
import { NotificationObject, getSortingValue, getEventLabelById, NotificationFilterCondition, deleteFilters, updateFilters, clearSort, changeSort, getEvents, getSubscriptions, clearFilters, loadNextPage, useNotificationSelector, setAsSeen, useNotificationDispatch, notificationSettingsService, getItems, getMessageByLang } from "@djem-solutions/dzyn";
import { getParentPrefix } from "@storage/slices/bucketObjects/bucketObjects-helpers";
import { HTMLRenderer } from "../HTMLRenderer/HTMLRenderer";

interface Row extends Omit<NotificationObject, "id"> {
  id: string;
  unseenClickHandler: (notificationId: number) => void;
  prefix: string;
}

type AdditionalClassNameProps = Parameters<NonNullable<TableProps<Row>["getAdditionalClassName"]>>[0];

const columns: TableColumn<Row>[] = [
  {
    title: "Сообщение",
    accessor: "message",
    sortable: true,
    withoutPadding: true,
    renderCell: (n) => (
      <div className="notifications-objects__cell--message">
        {!n.seen && <span className="notifications-objects__unseen" onClick={() => n.unseenClickHandler(+n.id)}></span>}
        {<HTMLRenderer html={n.message.messageHtml as string} to={`/b/verbucket?prefix=${getParentPrefix(n.prefix)}`} />}
      </div>
    ),
  },
  {
    title: "Тип",
    accessor: "event",
    sortable: true,
    withoutPadding: true,
    width: 280,
  },
  {
    title: "Автор",
    accessor: "author",
    sortable: true,
    withoutPadding: true,
    renderCell: ({ author }) => (
      <div onClick={() => GlobalModalService.showUserInfoDialog(author.id)} className="notifications-objects__cell--author">{author.name}</div>
    ),
    width: 150,
  },
  {
    title: "Дата",
    accessor: "date",
    sortable: true,
    withoutPadding: true,
    renderCell: ({ date }) => getShortDateTimeDisplayFormat(date),
    align: "right",
    width: 210,
  },
];

const pageLimit = 25;

export const NotificationsObjects: FC = () => {
  const dispatch = useNotificationDispatch();

  const notifications = useNotificationSelector((state) => state.notifications.notifications.items);
  const { page, isPageLoading, isLastPage, filters, } = useNotificationSelector(state => state.notifications.notifications);
  const sorting = useNotificationSelector(getSortingValue);
  const { isConnected, events } = useNotificationSelector(state => state.notifications);

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const tableRef = useRef<HTMLDivElement | null>(null);

  const unseenClickHandler = useCallback((messageId: number) => {
    dispatch(setAsSeen([messageId]));
  }, [dispatch]);

  const getRows = useCallback((): Row[] => notifications.map(n => {
    const { updatedByUserId, updatedByUserName } = n.eventLog.changes.values;
    const message = getMessageByLang(n.messages, notificationSettingsService.lang);
    const eventLabel = getEventLabelById(events.items, notificationSettingsService.lang, n.eventLog.event.id);

    return {
      id: n.id.toString(),
      message,
      event: eventLabel ? eventLabel : n.eventLog.event.translations[0].title,
      author: {
        id: updatedByUserId?.after ?? "",
        name: updatedByUserName?.after ?? "",
      },
      date: n.eventLog.createdAtSource,
      seen: !!n.seen,
      prefix: n.eventLog.changes.values.path.after ?? "",
      unseenClickHandler
    };
  }), [notifications, unseenClickHandler, events.items]);

  const getFilterSettings = (accessor?: string, value?: NotificationFilterValue[]) => {
    switch (accessor) {
      case "message": {
        const val = value ? (value as NotificationFilterValue<string>[])[0] : undefined;
        return notificationService.getSearchFilter("messages", val, "Сообщение");
      }

      case "event": {
        const val = value as NotificationFilterValue<string>[];
        return notificationService.getEventsFilter(
          "event.id",
          events.items.map((e) => {
            const label = getEventLabelById(events.items, notificationSettingsService.lang, e.id) ?? "";

            return {
              id: e.id,
              name: label,
              value: label,
            };
          }),
          val
        );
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
    dispatch(getEvents());
    dispatch(getSubscriptions());

    return () => {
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

  /* Получение/обновление уведомлений */
  useEffect(() => {
    if (!isConnected) return;
    dispatch(getItems({
      orderBy: sorting,
      limit: pageLimit,
      offset: 0,
      filters,
    })
    );
  }, [dispatch, filters, sorting, isConnected]);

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
      minColumnWidth={150}
      stickyHeader={true}
      filters={getFilters()}
      onSortBy={onSort}
      onFiltersUpdated={onFiltersUpdated}
      emptyRowsPlaceholder={isLoading ? <UILoader /> : "Нет уведомлений"}
      verticalAlign="center"
      headerVerticalAlign="center"
      getAdditionalClassName={getAdditionalClassName}
      getCellWrap={() => "break"}
      lazyLoad={{ maxVisibleRows: page * pageLimit }}
      size="m"
      className="notifications-objects"
    />
  );
};
