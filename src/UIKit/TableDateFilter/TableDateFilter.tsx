import { useTranslation } from "react-i18next";
import { TableFilterContainer, TableFilterContainerProps } from "@consta/uikit/__internal__/src/components/Table/FilterContainer/TableFilterContainer";
import { NotificationFilterValue } from "@storage/slices/notifications/notifications-types";
import { FC, useState } from "react";
import { getShortDateDisplayFormat } from "@share/helpers";
import { CombinedDateSelector, DateRange, PeriodPresetTypeEnum } from "../../modules/activityLog/components/CombinedDateSelector/CombinedDateSelector";
import "./TableDateFilter.scss";

export interface TableDateFilterProps extends Omit<TableFilterContainerProps, "onConfirm"> {
  onConfirm: (value: NotificationFilterValue<DateRange> | undefined) => void,
  filterValue: NotificationFilterValue<DateRange> | undefined,
  placeholder?: string;
}

export const TableDateFilter: FC<TableDateFilterProps> = ({
  onConfirm,
  onCancel,
  filterValue,
}) => {
  const { t } = useTranslation();

  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: filterValue?.value.startDate ?? null,
    endDate: filterValue?.value.endDate ?? null,
  });
  const [dateName, setDateName] = useState<string>(filterValue?.name ?? "");

  const nameHandler = (currentDateRange: DateRange) => {
    const startDateName = currentDateRange.startDate ? `от ${getShortDateDisplayFormat(new Date(currentDateRange.startDate))}` : "";
    const endDateName = currentDateRange.endDate ? `до ${getShortDateDisplayFormat(new Date(currentDateRange.endDate))}` : "";
    return `${startDateName} ${endDateName}`;
  };

  const selectHandler = (currentDateRange: DateRange, presetType: PeriodPresetTypeEnum) => {
    setDateName(presetType === PeriodPresetTypeEnum.Custom ? nameHandler(currentDateRange) : t(presetType));
    setDateRange(currentDateRange);
  };

  const confirmHandler = () => {
    onConfirm({
      name: dateName,
      value: dateRange
    });
  };

  return (
    <TableFilterContainer onCancel={onCancel} onConfirm={confirmHandler}>
      <CombinedDateSelector
        handleSelect={selectHandler}
        defaultValue={filterValue?.value ? [filterValue?.value.startDate ?? undefined, filterValue?.value.endDate ?? undefined] : undefined}
        isRange={true}
      />
    </TableFilterContainer>
  );
};