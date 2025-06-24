import { IconCalendar } from "@consta/icons/IconCalendar";
import { DatePicker } from "@consta/uikit/DatePicker";
import { primaryTextProps } from "@share/textProps";
import { UIText } from "@UIKit";
import { FC, useRef, useState } from "react";
import "./PermissionTableDatepicker.scss";

interface PermissionTableDatepickerProps {
  value: string | null;
}

export const PermissionTableDatepicker: FC<PermissionTableDatepickerProps> = ({
  value,
}) => {
  // const [value, setValue] = useState<Date | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);

  return value ? (
    <UIText {...primaryTextProps} view="primary">
      {new Date(value).toLocaleDateString()}
    </UIText>
  ) : (
    <div className="permission-table-datepicker">
      <div className="permission-table-datepicker__button">
        <IconCalendar
          view="primary"
          size="s"
          onClick={() => setIsOpen(!isOpen)}
          ref={buttonRef}
        />
      </div>
      <DatePicker
        // className={`ui-date-picker ${!itemValidityPeriod ? "ui-date-picker--hidden" : ""}`}
        className={`ui-date-picker ui-date-picker--hidden`}
        dropdownClassName="ui-date-picker__dropdown"
        rightSide={IconCalendar}
        iconSize="m"
        type="date"
        value={new Date()}
        onChange={(value) => {}}
        maxDate={new Date()}
        withClearButton
        dropdownOpen={isOpen}
        onDropdownOpen={setIsOpen}
        ignoreOutsideClicksRefs={[buttonRef]}
      />
    </div>
  );
};
