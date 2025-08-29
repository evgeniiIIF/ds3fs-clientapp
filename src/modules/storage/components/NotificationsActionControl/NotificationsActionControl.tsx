import "./NotificationsActionControl.scss";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { deleteFilters, updateFilters } from "@storage/slices/notifications/notifications-action";
import { Tabs, TabsItemDefault } from "@consta/uikit/Tabs";

interface Tab extends TabsItemDefault {
  value: string;
  count: number;
}

const cssRootName = "notifications-action-control";
const cn = (cls?: string, ext?: string) => {
  return `${cssRootName}${cls ? `__${cls}` : ""}${ext ? `--${ext}` : ""}`;
};

export const NotificationsActionControl = () => {
  const dispatch = useAppDispatch();

  const { totalUnseenWithFilters, totalIgnoreSeenFilter } = useAppSelector(state => state.notifications.notifications);

  const tabs: Tab[] = useMemo(() => {
    return [
      {
        label: "Все",
        value: "all",
        count: totalIgnoreSeenFilter,
      },
      {
        label: "Не прочитанные",
        value: "unseen",
        count: totalUnseenWithFilters,
      },
    ];
  }, [totalUnseenWithFilters, totalIgnoreSeenFilter]);

  const [isGrouping, setIsGrouping] = useState<boolean>(false);
  const [tab, setTab] = useState<Tab | null>(tabs[0]);

  const groupingHandler = (e: ChangeEvent<HTMLInputElement>) => {
    setIsGrouping(e.target.checked);
  };

  const changeTabHandler = (tab: Tab) => {
    setTab(tab);
    switch (tab.value) {
      case "unseen":
        dispatch(updateFilters([{
          key: "seen",
          condition: {
            op: "=",
            value: 0,
          }
        }]));
        break;

      default: {
        dispatch(deleteFilters(["seen"]));
      }
    }
  };

  useEffect(() => {

  }, []);

  return (
    <div className={cn()}>
      <Tabs
        value={tab}
        // onChange={setTab}
        onChange={changeTabHandler}
        items={tabs}
        view="clear"
        getItemRightSide={tab => (tab.count && <span className={cn("counter")}>{tab.count}</span>)}
        fitMode="scroll"
        size="s"
      />

      {/**
       * TODO: сделать группировку
       */}
      {/* <div className={cn("settings")}>
        <Switch
          label="Группировать"
          checked={isGrouping}
          onChange={groupingHandler}
        />
      </div> */}
    </div>
  );
};