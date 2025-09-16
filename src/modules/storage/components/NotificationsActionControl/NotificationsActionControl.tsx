import "./NotificationsActionControl.scss";
import { useCallback, useMemo, useState } from "react";
import { Tabs, TabsItemDefault } from "@consta/uikit/Tabs";
import { Button } from "@consta/uikit/Button";
import { IconAllDone } from "@consta/icons/IconAllDone";
import { deleteFilters, setAsSeenAll, updateFilters, useNotificationDispatch, useNotificationSelector } from "@djem-solutions/dzyn";

interface Tab extends TabsItemDefault {
  value: string;
  count: number;
}

const cssRootName = "notifications-action-control";
const cn = (cls?: string, ext?: string) => {
  return `${cssRootName}${cls ? `__${cls}` : ""}${ext ? `--${ext}` : ""}`;
};

export const NotificationsActionControl = () => {
  const dispatch = useNotificationDispatch();

  const { totalUnseenWithFilters, totalIgnoreSeenFilter } = useNotificationSelector(state => state.notifications.notifications);

  const tabs: Tab[] = useMemo(() => {
    return [
      {
        label: "Все",
        value: "all",
        count: totalIgnoreSeenFilter,
      },
      {
        label: "Непрочитанные",
        value: "unseen",
        count: totalUnseenWithFilters,
      },
    ];
  }, [totalUnseenWithFilters, totalIgnoreSeenFilter]);

  // const [isGrouping, setIsGrouping] = useState<boolean>(false);
  const [tab, setTab] = useState<Tab | null>(tabs[0]);

  // const groupingHandler = (e: ChangeEvent<HTMLInputElement>) => {
  //   setIsGrouping(e.target.checked);
  // };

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

  const markAsSeenAll = useCallback(() => {
    dispatch(setAsSeenAll());
  }, [dispatch]);

  return (
    <div className={cn()}>
      <Tabs
        value={tab}
        onChange={changeTabHandler}
        items={tabs}
        view="clear"
        getItemRightSide={tab => (tab.count && <span className={cn("counter")}>{tab.count}</span>)}
        fitMode="scroll"
        size="s"
      />

      <div className={cn("settings")}>
        {/**
         * TODO: сделать группировку
         */}
        {/* <Switch
          label="Группировать"
          checked={isGrouping}
          onChange={groupingHandler}
        /> */}
        <Button
          label={"Прочитать все"}
          iconLeft={IconAllDone}
          view="clear"
          className={cn("actions", "read-all")}
          onClick={markAsSeenAll}
        />
      </div>
    </div>
  );
};