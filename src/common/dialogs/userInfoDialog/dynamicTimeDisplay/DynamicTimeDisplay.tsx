import { FC, useEffect, useState } from "react";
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
  const [currentUtcTime, setCurrentUtcTime] = useState<Date>(new Date());

  const pureUtcTime = new Date(
    currentUtcTime.getTime() + currentUtcTime.getTimezoneOffset() * 60000
  );

  const userLocalTime = (userTimeZone: number): Date => {
    return new Date(pureUtcTime.getTime() + userTimeZone * 60000);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentUtcTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className={cn()}>
      <div className={cn("time")}>{formatTimeHHMMSS(userLocalTime(timezoneOffset))}</div>
      <div className={cn("zone")}>{`UTC ${timezoneOffset >= 0 ? "+" : ""}${timezoneOffset / 60}`}</div>
    </div>
  );
};