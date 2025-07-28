import { getFullDateTimeDisplayFormat, getShortDateDisplayFormat, isDateExpired, isMoscowTimeZone, TimeZone } from "@share/helpers";
import { UITooltip } from "@UIKit";
import { Text } from "@consta/uikit/Text";
import { FC, useRef, useState } from "react";
import "./DateTableCell.scss";
import { createClassName } from "@share/helpers/styles.helper";
import { useTranslation } from "react-i18next";

interface DateTableCellProps {
  value: Date | null
}

const cssRootName = "date-table-cell";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const DateTableCell: FC<DateTableCellProps> = ({
  value
}) => {
  const { t } = useTranslation();

  const [isTooltipOpen, setIsTooltipOpen] = useState<boolean>(false);
  const [openDelay, setOpenDelay] = useState<NodeJS.Timeout | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    const timer = setTimeout(() => {
      setIsTooltipOpen(true);
    }, 300);
    setOpenDelay(timer);
  };

  const handleMouseLeave = () => {
    if (openDelay) {
      clearTimeout(openDelay);
      setOpenDelay(null);
    }
    setIsTooltipOpen(false);
  };

  return (
    <>
      <Text 
        view="primary" 
        size="xs" 
        className={`${cn()} ${value && isDateExpired(value) ? "expired" : ""}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        ref={ref}
      >
        {value ? getShortDateDisplayFormat(value) : ""}
      </Text>
      {value && (
        <UITooltip
          className={cn("tooltip")}
          direction="downCenter"
          spareDirection="downStartLeft"
          isOpen={isTooltipOpen}
          size='l'
          anchorRef={ref}
        >
          <div className={cn("tooltip-items")}>
            <div>{t("texts.expires")}</div>
            <div>{getFullDateTimeDisplayFormat(value)}</div>
            {!isMoscowTimeZone() && (
              <>
                <div>{t("texts.moscowTime")}</div>
                <div>{getFullDateTimeDisplayFormat(value, TimeZone.Moscow)}</div>
              </>
            )}
            <div>UTC:</div>
            <div>{getFullDateTimeDisplayFormat(value, TimeZone.UTC)}</div>
          </div>
        </UITooltip>
      )}
    </>
  );
};