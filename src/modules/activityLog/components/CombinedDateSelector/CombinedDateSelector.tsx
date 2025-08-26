import { DateTime } from "@consta/uikit/DateTime";
import { createClassName } from "@share/helpers/styles.helper";
import { FC } from "react";
import "./CombinedDateSelector.scss";
import { UIButton } from "@UIKit";
import { getEndDayDate } from "@share/helpers";

const cssRootName = "combined-date-selector";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export enum PeriodPresetTypeEnum {
  AllTime,
  Today,
  Yesterday,
  ThisWeek,
  LastWeek,
  ThisMonth,
  ThisYear,
  Custom
}

export interface PresetItem {
  label: string;
  type: PeriodPresetTypeEnum;
  getRange: () => [Date | null, Date | null];
}

export interface DateRange  {
  startDate: Date | null;
  endDate: Date | null;
}

export interface CombinedDateSelectorProps {
  handleSelect: (dateRange: DateRange, presetType: PeriodPresetTypeEnum) => void;
  presets: PresetItem[];
}

export const CombinedDateSelector: FC<CombinedDateSelectorProps> = ({
  handleSelect,
  presets,
}) => {

  const handlePeriodSelect = (value: [Date | null, Date | null], presetType: PeriodPresetTypeEnum) => {
    const [start, end] = value;
    handleSelect({ startDate: start, endDate: end }, presetType);
  };

  return (
    <div className={cn()}>
      <div className={cn("body")}>
        <div className={cn("preset-list")}>
          {presets.map((item, index) => (
          <UIButton 
            key={index}
            label={item.label}
            onClick={() => handlePeriodSelect(item.getRange(), item.type)}
          />
        ))}
        </div>
        <div className={cn("date-time")}>
          <DateTime
            onChange={(value) => handlePeriodSelect([ null, getEndDayDate(value)], PeriodPresetTypeEnum.Custom)}
            maxDate={new Date()}
          />
        </div>
      </div>
    </div>
  );
};