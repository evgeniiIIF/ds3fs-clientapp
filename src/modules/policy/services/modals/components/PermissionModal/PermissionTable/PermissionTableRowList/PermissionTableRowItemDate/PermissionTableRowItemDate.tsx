import { useDatePickerLocale } from "@share/hooks";
import { FC, useCallback, useRef, useState } from "react";
import { DatePicker } from "@consta/uikit/DatePicker";
import { IconClose } from "@consta/icons/IconClose";
import { UITooltip } from "@UIKit";
import { createClassName } from "@share/helpers/styles.helper";
import "./PermissionTableRowItemDate.scss";
import { getDateDisplayFormat, isMoscowTimeZone, TimeZone } from "@share/helpers";
import { useTranslation } from "react-i18next";
import { ReactComponent as IconCalendar } from "../../../../../../../../../assets/images/calendar.svg";

interface PermissionTableRowItemDateProps {
  isReadonly: boolean;
  expirationDate: Date | null;
  setExpirationDate: (date: Date | null) => void;
}

const cssRootName = "permission-table-row-item-date";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const PermissionTableRowItemDate: FC<PermissionTableRowItemDateProps> = ({ isReadonly, expirationDate, setExpirationDate }) => {
  const { t } = useTranslation();

  const [isDateSelectorOpen, setIsDateSelectorOpen] = useState<boolean>(false);
  const [isTooltipOpen, setIsTooltipOpen] = useState<boolean>(false);
  const [openDelay, setOpenDelay] = useState<NodeJS.Timeout | null>(null);
  const locale = useDatePickerLocale();
  const ref = useRef<HTMLDivElement>(null);

  const onDropdownOpen = useCallback((open: boolean) => {
    setIsTooltipOpen(false);
    setIsDateSelectorOpen(open);
    if (open) {
      ref.current?.focus();
    }
  }, []);

  const handleCalendarOpen = () => {
    setIsDateSelectorOpen(true);
  };

  const setExpirationDateValue = useCallback((value: Date | null) => {
    if (value) {
      value.setDate(value.getDate() + 1);
      value.setSeconds(value.getSeconds() - 1);
    }
    setExpirationDate(value);
  }, [setExpirationDate]);

  const handleClearExpirationDate = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setExpirationDateValue(null);
  };

  const handleOpenTooltip = (value: boolean) => {
    if (!isDateSelectorOpen) {
      setIsTooltipOpen(value);
    }
  };

    const handleMouseEnter = () => {
    const timer = setTimeout(() => {
      handleOpenTooltip(true);
    }, 300);
    setOpenDelay(timer);
  };

  const handleMouseLeave = () => {
    if (openDelay) {
      clearTimeout(openDelay);
      setOpenDelay(null);
    }
    handleOpenTooltip(false);
  };

  return (
    <div className={cn()}>
      <div onClick={handleCalendarOpen} style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", position: "relative", cursor: "pointer" }}>
        {!expirationDate && !isReadonly && <div className={cn("icon")}>
          <IconCalendar />
        </div>}
        {expirationDate && (
          <UITooltip
            className={cn("tooltip")}
            direction="downCenter"
            spareDirection="downStartLeft"
            isOpen={isTooltipOpen}
            size='l'
            anchorRef={ref}
          >
            <div className={cn("tooltip-items")}>
              <div className={cn("tooltip-item")}>
                <div>{t("texts.expires")}</div>
                <div>{getDateDisplayFormat(expirationDate)}</div>
              </div>
              {!isMoscowTimeZone() && (
                <div className={cn("tooltip-item")}>
                  <div>{t("texts.moscowTime")}</div>
                  <div>{getDateDisplayFormat(expirationDate, TimeZone.Moscow)}</div>
                </div>
              )}
              <div className={cn("tooltip-item")}>
                <div>UTC:</div>
                <div>{getDateDisplayFormat(expirationDate, TimeZone.UTC)}</div>
              </div>
            </div>
          </UITooltip>
        )}
        <DatePicker
          locale={locale}
          className={!expirationDate ? "display-none" : cn("value")}
          dropdownClassName="z-index-1001"
          ref={ref}
          value={expirationDate}
          onClick={(e) => e.stopPropagation()}
          onChange={setExpirationDateValue}
          dropdownOpen={isDateSelectorOpen}
          onDropdownOpen={onDropdownOpen}
          view="clear"
          disabled={isReadonly}
          onMouseEnter={() => handleMouseEnter()}
          onMouseLeave={() => handleMouseLeave()}
          minDate={new Date()}
        />
        {expirationDate && !isReadonly && (
          <button className={cn("clear")} onClick={handleClearExpirationDate}>
            <IconClose view="primary" size="s" />
          </button>
        )}
      </div>
    </div>
  );
};