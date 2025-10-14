import { FC, useCallback, useEffect, useState } from "react";
import { formatTimeHHMMSS } from "@share/helpers";
import { createClassName } from "@share/helpers/styles.helper";
import "./DynamicTimeDisplay.scss";

interface IDynamicTimeDisplayProps {
  timezoneOffset: number;
}

const cssRootName = "dynamic-time-display";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const DynamicTimeDisplay: FC<IDynamicTimeDisplayProps> = ({
  timezoneOffset,
}) => {
  const [userLocalTime, setUserLocalTime] = useState<Date>(new Date());

  const calcUserTime = useCallback(() => {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    setUserLocalTime(new Date(utc - timezoneOffset * 60000));    
  }, [timezoneOffset]);

  useEffect(() => {
    calcUserTime();
    const timer = setInterval(() => {
      calcUserTime();
    }, 1000);

    return () => clearInterval(timer);
  }, [calcUserTime]);

  return (
    <div className={cn()}>
      <div className={cn("time")}>{formatTimeHHMMSS(userLocalTime)}</div>
      <div className={cn("zone")}>
        {/* ToDo: сделать отображение зоны "нормально", как везде. Тут отсебятина, бывают еще и минуты. */}
        {`UTC${timezoneOffset > 0 ? "-" : "+"}${Math.abs(timezoneOffset / 60)}`}
      </div>
    </div>
  );
};