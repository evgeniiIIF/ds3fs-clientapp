import { Switch } from "@consta/uikit/Switch";
import "./NotificationsActionControl.scss";
import { ChangeEvent, useState } from "react";
import { useAppSelector } from "@storage/slices/store";

const cssRootName = "notifications-action-control";
const cn = (cls?: string, ext?: string) => {
  return `${cssRootName}${cls ? `__${cls}` : ""}${ext ? `--${ext}` : ""}`;
};

export const NotificationsActionControl = () => {
  const { total, totalUnseen } = useAppSelector(state => state.notifications.notifications);

  const [isGrouping, setIsGrouping] = useState<boolean>(false);

  const groupingHandler = (e: ChangeEvent<HTMLInputElement>) => {
    setIsGrouping(e.target.checked);
  };

  return (
    <div className={cn()}>
      <div className={cn("list")}>
        <div className={`${cn("item")} active`}>
          Все <span className={cn("item", "counter")}>{total}</span>
        </div>
        <div className={`${cn("item")} `}>
          Не прочитанные <span className={cn("item", "counter")}>{totalUnseen}</span>
        </div>

        {/**
         * TODO:
         * Добавить уведомления с пометкой "Важно"
         */}
        {/* <div className={`${cn("item")} `}>
          Важно <span className={cn("item", "counter")}>1</span>
        </div> */}
      </div>

      <div className={cn("settings")}>
        <Switch
          label="Группировать"
          checked={isGrouping}
          onChange={groupingHandler}
        />
      </div>
    </div>
  );
};