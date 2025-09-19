import { DateTime } from "@consta/uikit/DateTime";
import { createClassName } from "@share/helpers/styles.helper";
import { FC, useMemo, useState } from "react";
import "./CombinedDateSelector.scss";
import { UIButton } from "@UIKit";
import { getEndDayDate } from "@share/helpers";
import { useTranslation } from "react-i18next";
import { endOfDay, endOfMonth, endOfWeek, endOfYear, startOfDay, startOfMonth, startOfWeek, startOfYear, subDays, subWeeks } from "@djem-solutions/dzyn";
import { t } from "i18next";

const cssRootName = "combined-date-selector";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export enum PeriodPresetTypeEnum {
  AllTime = "AllTime",
  Today = "Today",
  Yesterday = "Yesterday",
  ThisWeek = "ThisWeek",
  LastWeek = "LastWeek",
  ThisMonth = "ThisMonth",
  ThisYear = "ThisYear",
  Custom = 0,
}

export interface PresetItem {
  label: string;
  type: PeriodPresetTypeEnum;
  getRange: () => [Date | null, Date | null];
}

export interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}

export interface CombinedDateSelectorProps {
  handleSelect: (dateRange: DateRange, presetType: PeriodPresetTypeEnum) => void;
  presets?: PresetItem[];
  defaultValue?: [Date?, Date?];
  isRange?: boolean;
}

export const getPeriodLabel = (preset: Exclude<PeriodPresetTypeEnum, PeriodPresetTypeEnum.Custom>) => t(`date.${preset}`);

export const CombinedDateSelector: FC<CombinedDateSelectorProps> = ({
  handleSelect,
  presets,
  isRange,
  defaultValue,
}) => {
  const { t } = useTranslation();

  const [dateRange, setDateRange] = useState<[Date?, Date?]>(defaultValue ?? []);

  const handlePeriodSelect = (value: [Date?, Date?], presetType: PeriodPresetTypeEnum) => {
    const [start, end] = value;
    setDateRange(value);
    handleSelect({ startDate: start ? start : null, endDate: end ? getEndDayDate(end) : null }, presetType);
  };

  const currentPresets = useMemo(() => {
    if (presets) return presets;

    const defaultPeriodPresets = [
      {
        label: getPeriodLabel(PeriodPresetTypeEnum.AllTime),
        type: PeriodPresetTypeEnum.AllTime,
        getRange: (): [null, null] => {
          return [null, null];
        }
      },
      {
        label: getPeriodLabel(PeriodPresetTypeEnum.Today),
        type: PeriodPresetTypeEnum.Today,
        getRange: (): [Date, Date] => {
          const now = new Date();
          return [startOfDay(now), endOfDay(now)];
        }
      },
      {
        label: getPeriodLabel(PeriodPresetTypeEnum.Yesterday),
        type: PeriodPresetTypeEnum.Yesterday,
        getRange: (): [Date, Date] => {
          const yesterday = subDays(new Date(), 1);
          return [startOfDay(yesterday), endOfDay(yesterday)];
        }
      },
      {
        label: getPeriodLabel(PeriodPresetTypeEnum.ThisWeek),
        type: PeriodPresetTypeEnum.ThisWeek,
        getRange: (): [Date, Date] => {
          const now = new Date();
          return [startOfWeek(now), endOfWeek(now)];
        }
      },
      {
        label: getPeriodLabel(PeriodPresetTypeEnum.LastWeek),
        type: PeriodPresetTypeEnum.LastWeek,
        getRange: (): [Date, Date] => {
          const lastWeek = subWeeks(new Date(), 1);
          return [startOfWeek(lastWeek), endOfWeek(lastWeek)];
        }
      },
      {
        label: getPeriodLabel(PeriodPresetTypeEnum.ThisMonth),
        type: PeriodPresetTypeEnum.ThisMonth,
        getRange: (): [Date, Date] => {
          const now = new Date();
          return [startOfMonth(now), endOfMonth(now)];
        }
      },
      {
        label: getPeriodLabel(PeriodPresetTypeEnum.ThisYear),
        type: PeriodPresetTypeEnum.ThisYear,
        getRange: (): [Date, Date] => {
          const now = new Date();
          return [startOfYear(now), endOfYear(now)];
        }
      }
    ];

    return defaultPeriodPresets;
  }, [t, presets]);

  return (
    <div className={cn()}>
      <div className={cn("body")}>
        {currentPresets &&
          <div className={cn("preset-list")}>
            {(currentPresets).map((item, index) => (
              <UIButton
                key={index}
                label={item.label}
                onClick={() => {
                  const [start, end] = item.getRange();
                  handlePeriodSelect([start ?? undefined, end ?? undefined], item.type);
                }}
              />
            ))}
          </div>
        }
        <div className={cn("date-time")}>
          <DateTime
            value={dateRange}
            onChangeRange={isRange ? (value) => handlePeriodSelect(value, PeriodPresetTypeEnum.Custom) : undefined}
            onChange={!isRange ? (value) => handlePeriodSelect([undefined, getEndDayDate(value)], PeriodPresetTypeEnum.Custom) : undefined}
            maxDate={new Date()}
          />
        </div>
      </div>
    </div>
  );
};