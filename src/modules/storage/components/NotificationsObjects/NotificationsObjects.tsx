import { FC, useCallback, useEffect, useRef, useState } from "react";
import "./NotificationsObjects.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { getNotifications } from "@storage/slices/notifications/notifications-slice";
import { Notification, NotificationFilterCondition, NotificationFilterValue, NotificationMessage, NotificationObject } from "@storage/slices/notifications/notifications-types";
import { deleteFilters, getEvents, getSubscriptions, loadNextPage, send, updateFilters } from "@storage/slices/notifications/notifications-action";
import i18next from "i18next";
import { Table, TableColumn, TableProps, TableTextFilter } from "@consta/uikit/Table";
import { getShortDateTimeDisplayFormat } from "@share/helpers";
import { Filters, SelectedFilters } from "@consta/uikit/__internal__/src/components/Table/filtering";
import { getEventLabelById, getFilterObjectByKey, isValidKey } from "@storage/slices/notifications/notification-helper";
import { UILoader, TableSearchFilter, TableDateFilter } from "@UIKit";
import { GlobalModalService } from "@share/services";
import { DateRange } from "modules/activityLog/components/CombinedDateSelector/CombinedDateSelector";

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

  const getFilterSettings = useCallback((accessor?: string) => {
    switch (accessor) {
      case "message": {
        return {
          component: TableSearchFilter,
          filterer: (cellValue: NotificationMessage, filterValue: NotificationFilterValue): boolean => {
            const { value } = filterValue;
            if (!value) return true;
            return cellValue.messagePlain.toLowerCase().includes((value as string).toLowerCase());
          },
          props: {
            placeholder: "Сообщение"
          }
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
          filterer: (cellValue: string, filterValues: NotificationFilterValue[]) => {
            return filterValues.some(
              (filterValue) => filterValue && (filterValue.value as string).includes(cellValue),
            );
          },
        };
      }

      case "author": {
        return {
          component: TableSearchFilter,
          filterer: (cellValue: NotificationObject["author"], filterValue: NotificationFilterValue): boolean => {
            const { value } = filterValue;
            if (!value) return true;
            return cellValue.name.toLowerCase().includes((value as string).toLowerCase());
          },
          props: {
            placeholder: "Автор"
          }
        };
      }

      case "date": {
        return {
          component: TableDateFilter,
          filterer: (cellValue: string, filterValue: NotificationFilterValue): boolean => {
            const cellDate = new Date(cellValue);
            const { startDate, endDate } = filterValue.value as DateRange;

            if (startDate) {
              return startDate <= cellDate;
            }

            if (endDate) {
              return endDate >= cellDate;
            }

            return true;
          },
        };
      }

      default: {
        return {
          component: TableTextFilter,
          props: {
            withSearch: true,
            items: notifications.map(n => {
              if (!accessor || !isValidKey(n, accessor)) throw new Error("Invalid accessor");
              const label = n[accessor];
              return {
                id: n.id,
                name: label,
                value: label,
              };
            }),
          },
          filterer: (cellValue: string, filterValues: NotificationFilterValue[]) => {
            return filterValues.some(
              (filterValue) => filterValue && (filterValue.value as string).includes(cellValue),
            );
          }
        };
      }
    }
  }, [events.items, notifications]);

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
    console.log(newFilters);
    const res: { key: string, condition: NotificationFilterCondition }[] = [];
    const removeFilterKeys: string[] = [];

    Object.entries(newFilters).forEach(([filterKey, selectedFilter]) => {
      const { key, condition } = getFilterObjectByKey(filterKey, selectedFilter.value);

      if (!condition) {
        removeFilterKeys.push(key);
        return;
      }

      res.push({ key, condition });
    });

    if (removeFilterKeys.length) dispatch(deleteFilters(removeFilterKeys));
    if (res.length) dispatch(updateFilters(res));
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
