import { DateRange } from "@activityLog/components/CombinedDateSelector/CombinedDateSelector";
import { FilterComponentProps } from "@consta/uikit/__internal__/src/components/Table/filtering";
import { TableTextFilter } from "@consta/uikit/Table";
import { getEndDayDate } from "@share/helpers";
import { NotificationFilterValue, NotificationFilterSettings } from "@storage/slices/notifications/notifications-types";
import { TableSearchFilterProps, TableSearchFilter, TableDateFilter, TableDateFilterProps } from "@UIKit";

type Item = {
  name: string;
  value: string;
};

export class NotificationService {
  getSearchFilter(filterKey: string, value?: NotificationFilterValue<string>, placeholder?: string): NotificationFilterSettings<TableSearchFilterProps> {
    return {
      component: TableSearchFilter,
      props: {
        placeholder,
        onCancel: () => { },
        onConfirm: () => { },
        filterValue: value,
      },
      filterer: () => true,
      filterKey,
      condition: value && {
        op: "like",
        value: `%${value.value}%`,
      },
    };
  }

  getEventsFilter(filterKey: string, items?: Item[], value?: NotificationFilterValue<string>[]): NotificationFilterSettings<FilterComponentProps & {
    items?: Item[];
    withSearch?: boolean;
    title?: string;
    emptySearchText?: string;
  }> {
    return {
      component: TableTextFilter,
      props: {
        withSearch: true,
        items,
        onCancel: () => { },
        onConfirm: () => { },
        filterValue: value,
      },
      filterer: () => true,
      filterKey,
      condition: value && {
        op: "in",
        value: value.map((v) => v.id ?? v.name),
      },
    };
  }

  getDateFilter(filterKey: string, value?: NotificationFilterValue<DateRange>): NotificationFilterSettings<TableDateFilterProps> {
    const date = value?.value;
    const startDate = !date?.startDate ? new Date(0).toISOString() : date.startDate.toISOString();
    const endDate = !date?.endDate ? getEndDayDate(new Date()).toISOString() : date.endDate.toISOString();

    return {
      component: TableDateFilter,
      filterer: () => true,
      filterKey: filterKey,
      condition: date && {
        op: "between",
        value: [startDate, endDate],
      },
    };
  }
}

export const notificationService = new NotificationService();