import { FC, useRef, useState } from "react";
import {
  columns,
  PermissionTableColType,
} from "../../PermissionModal.constants";
import { UICheckbox, UIText } from "@UIKit";
import { PermissionTableRowItemName } from "./PermissionTableRowItemName/PermissionTableRowItemName";
import { IconCalendar } from "@consta/icons/IconCalendar";
import "./PermissionTableRow.scss";
import { DatePicker } from "@consta/uikit/DatePicker";
import { primaryTextProps } from "@share/textProps";

interface PermissionTableRowProps {
  isActive: boolean;
  itemActions: any[];
  itemPrincipalName: string;
  itemValidityPeriod: string | null;
  columns: typeof columns;
}

export const PermissionTableRow: FC<PermissionTableRowProps> = ({
  isActive,
  columns,
  itemActions,
  itemPrincipalName,
  itemValidityPeriod,
}) => {
  const [value, setValue] = useState<Date | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);

  return (
    <tr>
      {columns.map((col) => {
        return (
          <td
            className={`${!isActive ? "permission-table-row-groupe-bg" : ""}`}
            key={col.accessor}
            data-label={col.accessor}
          >
            {(() => {
              switch (col.type) {
                case PermissionTableColType.INFO:
                  return (
                    <PermissionTableRowItemName
                      isActive={isActive}
                      text={itemPrincipalName}
                    />
                  );
                case PermissionTableColType.DATE:
                  return (
                    <div className="permission-table-row-date">
                      {/* {itemValidityPeriod ? (
                        <div className="permission-table-row-date__text">
                          <UIText {...primaryTextProps} view="primary">
                            {itemValidityPeriod}
                          </UIText>
                        </div>
                      ) : (
                        <div className="permission-table-row-date__icon">
                          <IconCalendar view="secondary" size="s" />
                          <div className="filter-panel__date-fields">
                          </div>
                        </div>
                      )} */}
                      <div
                        className="permission-table-row-date__button"
                        onClick={() => setIsOpen(!isOpen)}
                        ref={buttonRef}
                      >
                        {itemValidityPeriod ? (
                          <div className="permission-table-row-date__text">
                            <UIText {...primaryTextProps} view="primary">
                              {itemValidityPeriod}
                            </UIText>
                          </div>
                        ) : (
                          <IconCalendar view="secondary" size="s" />
                        )}
                      </div>

                      <DatePicker
                        // className={`ui-date-picker ${!itemValidityPeriod ? "ui-date-picker--hidden" : ""}`}
                        className={`ui-date-picker ui-date-picker--hidden`}
                        dropdownClassName="ui-date-picker__dropdown"
                        rightSide={IconCalendar}
                        iconSize="m"
                        type="date"
                        value={new Date()}
                        onChange={(value) => setValue(value)}
                        maxDate={new Date()}
                        withClearButton
                        dropdownOpen={isOpen}
                        onDropdownOpen={setIsOpen}
                        ignoreOutsideClicksRefs={[buttonRef]}
                      />
                    </div>
                  );
                default:
                  return (
                    <UICheckbox
                      checked={itemActions.includes(col.accessor)}
                      // label={col.accessor}
                      onChange={() => {}}
                      size="xs"
                    />
                  );
              }
            })()}
          </td>
        );
      })}
    </tr>
  );
};
