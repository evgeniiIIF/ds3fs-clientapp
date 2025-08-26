import { startOfDay, endOfDay, } from "date-fns";
import { TableFilterContainerProps } from "@consta/uikit/__internal__/src/components/Table/FilterContainer/TableFilterContainer";
import { NotificationFilterValue } from "@storage/slices/notifications/notifications-types";
import { FC } from "react";
import { getShortDateDisplayFormat } from "@share/helpers";
import { CombinedDateSelector, DateRange, PeriodPresetTypeEnum } from "../../modules/activityLog/components/CombinedDateSelector/CombinedDateSelector";

interface TableSerchFilterProps extends Omit<TableFilterContainerProps, "onConfirm"> {
  onConfirm: (value: NotificationFilterValue | undefined) => void,
  filterValue: NotificationFilterValue,
  placeholder?: string;
}

export const TableDateFilter: FC<TableSerchFilterProps> = ({
  onConfirm,
}) => {
  const nameHandler = (dateRange : DateRange) => {
    const startDateName = dateRange.startDate ? `от ${getShortDateDisplayFormat(new Date(dateRange.startDate))}` : "";
    const endDateName = dateRange.endDate ? `до ${getShortDateDisplayFormat(new Date(dateRange.endDate))}` : "";
    return `${startDateName} ${endDateName}`;
  };

  const selectHandler = (dateRange: DateRange) => {
    onConfirm({
      name: nameHandler(dateRange),
      value: dateRange
    });
  };

  return (
    <CombinedDateSelector
      handleSelect={selectHandler}
      presets={[
        {
          label: "Все время",
          type: PeriodPresetTypeEnum.AllTime,
          getRange: (): [null, null] => {
            return [null, null];
          }
        },
        {
          label: "Сегодня",
          type: PeriodPresetTypeEnum.Today,
          getRange: (): [Date, Date] => {
            const now = new Date();
            return [startOfDay(now), endOfDay(now)];
          }
        },
      ]}
    />
  );
};