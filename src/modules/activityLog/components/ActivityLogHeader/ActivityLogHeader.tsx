import { createClassName } from "@share/helpers/styles.helper";
import { Text } from "@consta/uikit/Text";
import { FC, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { startOfDay, endOfDay, subDays, startOfWeek, endOfWeek, subWeeks, startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";
import { useTranslation } from "react-i18next";
import { FilterGroup, SelectedFiltersPanel, UIButton, UICheckbox } from "@UIKit";
import { Button } from "@consta/uikit/Button";
import { Select } from "@consta/uikit/Select";
import { Popover } from "@consta/uikit/Popover";
import { IconUser } from "@consta/icons/IconUser";
import { IconBookmarkStroked } from "@consta/icons/IconBookmarkStroked";
import { ReactComponent as IconCalendar } from "@assets/images/calendar.svg";
import { LogEventType } from "@activityLog/models/log.model";
import "./ActivityLogHeader.scss";
import { GlobalModalService } from "@share/services";
import { IUserItem, PrincipalType } from "@share/models/member.model";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { IconDataNull } from "@consta/icons/IconDataNull";
import { CombinedDateSelector, DateRange, PeriodPresetTypeEnum } from "../CombinedDateSelector/CombinedDateSelector";
import { IFilters } from "../ActivityLog/ActivityLog";

const cssRootName = "activity-log-header";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

enum FilterGroupTypeEnum  {
  Users = "Users",
  Events = "Events",
  Date = "Date",
}

type EventItem = {
  id: string | null;
  label: string;
  value: LogEventType | null;
};

export interface ActivityLogHeaderProps {
  hasChildren: boolean;
  filters: IFilters;
  setFilters: React.Dispatch<React.SetStateAction<IFilters>>;
  isBucket: boolean;
  objectName: string;
  description: string;
}

export const ActivityLogHeader: FC<ActivityLogHeaderProps> = ({
  hasChildren, filters, setFilters, isBucket, objectName, description
}) => {
  const { t } = useTranslation();
  const [datePresetType, setDatePresetType] = useState<PeriodPresetTypeEnum>(PeriodPresetTypeEnum.AllTime);
  const [isPopoverVisible, setIsPopoverVisible] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<FilterGroup<FilterGroupTypeEnum>[]>([]);
  const anchorRef = useRef<HTMLButtonElement>(null);

  const handleDateRangeSelect = (range: DateRange, presetType: PeriodPresetTypeEnum) => {
    setFilters(prev => ({ ...prev, date: range }));
    setDatePresetType(presetType);
    setIsPopoverVisible(false);
  };

  const getLabelDateRangeButton = () => {
    if (datePresetType === PeriodPresetTypeEnum.Custom) {
      return `${t("search.before")}: ${filters.date.endDate ? filters.date.endDate.toLocaleDateString() : ""}`;
    }
    return periodLablel[datePresetType];
  };

  const handleDeleteSelectedFilter = useCallback((id: string, groupId: FilterGroupTypeEnum) => {
    setFilters(prev => ({
      ...prev,
      users: prev.users?.filter(userId => userId !== id) ?? [],
    }));

    setSelectedFilters(prev =>
      prev.map(group =>
        group.id === groupId
          ? { ...group, items: group.items.filter(item => item.id !== id) }
          : group
      )
    );
  }, [setFilters, setSelectedFilters]);

  const handleSetSelectedMembers = async (users: IUserItem[]) => {
    setFilters(prev => ({
      ...prev,
      users: [
        ...(prev.users ?? []),
        ...users
          .map(u => u.id)
          .filter(id => !(prev.users ?? []).includes(id)),
      ],
    }));

    setSelectedFilters(prev =>
      prev.map(group =>
        group.id === FilterGroupTypeEnum.Users
          ? {
              ...group,
              items: [
                ...group.items,
                ...users
                  .filter(user => !group.items.some(item => item.id === user.id))
                  .map(user => ({ id: user.id, label: `${user.lastName} ${user.firstName}` })),
              ],
            }
          : group
      )
    );
  };

  const openAddUserPanel = async () => {
    await GlobalModalService.showMembersAddDialog(PrincipalType.User, handleSetSelectedMembers);
  };

  const defaultSelectedFilters = useMemo<FilterGroup<FilterGroupTypeEnum>[]>(() => [
    {
      id: FilterGroupTypeEnum.Users,
      icon: IconUser,
      items: [],
      onClick: (itemId: string, groupId: FilterGroupTypeEnum) => handleDeleteSelectedFilter(itemId, groupId),
    },
    {
      id: FilterGroupTypeEnum.Events,
      icon: IconBookmarkStroked,
      items: [],
      onClick: (itemId: string, groupId: FilterGroupTypeEnum) => handleDeleteSelectedFilter(itemId, groupId),
    },
    {
      id: FilterGroupTypeEnum.Date,
      icon: IconCalendar,
      items: [],
      onClick: (itemId: string, groupId: FilterGroupTypeEnum) => handleDeleteSelectedFilter(itemId, groupId),
    }
  ], [handleDeleteSelectedFilter]);

  useEffect(() => {
    setSelectedFilters(defaultSelectedFilters);
  }, [defaultSelectedFilters]);

  const options: EventItem[] = [
    { id: "all", label: t("logs.events.all"), value: null },
    { id: LogEventType.Create, label: t("logs.events.create"), value: LogEventType.Create },
    { id: LogEventType.Update, label: t("logs.events.update"), value: LogEventType.Update },
    { id: LogEventType.Delete, label: t("logs.events.delete"), value: LogEventType.Delete },
    { id: LogEventType.SetPolicyFolder, label: t("logs.events.setPolicyFolder"), value: LogEventType.SetPolicyFolder },
    { id: LogEventType.FileSystemSync, label: t("logs.events.fileSystemSync"), value: LogEventType.FileSystemSync },
    { id: LogEventType.MoveObject, label: t("logs.events.moveObject"), value: LogEventType.MoveObject },
    { id: LogEventType.UpdateFileContent, label: t("logs.events.updateFileContent"), value: LogEventType.UpdateFileContent },
  ];

  const periodLablel = {
    [PeriodPresetTypeEnum.AllTime]: t("date.AllTime"),
    [PeriodPresetTypeEnum.Today]: t("date.Today"),
    [PeriodPresetTypeEnum.Yesterday]: t("date.Yesterday"),
    [PeriodPresetTypeEnum.ThisWeek]: t("date.ThisWeek"),
    [PeriodPresetTypeEnum.LastWeek]: t("date.LastWeek"),
    [PeriodPresetTypeEnum.ThisMonth]:  t("date.ThisMonth"),
    [PeriodPresetTypeEnum.ThisYear]: t("date.ThisYear"),
  };

  const periodPresets = [
    {
      label: periodLablel[PeriodPresetTypeEnum.AllTime],
      type: PeriodPresetTypeEnum.AllTime,
      getRange: (): [null, null] => {
        return [null, null];
      }
    },
    {
      label: periodLablel[PeriodPresetTypeEnum.Today],
      type: PeriodPresetTypeEnum.Today,
      getRange: (): [Date, Date] => {
        const now = new Date();
        return [startOfDay(now), endOfDay(now)];
      }
    },
    {
      label: periodLablel[PeriodPresetTypeEnum.Yesterday],
      type: PeriodPresetTypeEnum.Yesterday,
      getRange: (): [Date, Date] => {
        const yesterday = subDays(new Date(), 1);
        return [startOfDay(yesterday), endOfDay(yesterday)];
      }
    },
    {
      label: periodLablel[PeriodPresetTypeEnum.ThisWeek],
      type: PeriodPresetTypeEnum.ThisWeek,
      getRange: (): [Date, Date] => {
        const now = new Date();
        return [startOfWeek(now), endOfWeek(now)];
      }
    },
    {
      label: periodLablel[PeriodPresetTypeEnum.LastWeek],
      type: PeriodPresetTypeEnum.LastWeek,
      getRange: (): [Date, Date] => {
        const lastWeek = subWeeks(new Date(), 1);
        return [startOfWeek(lastWeek), endOfWeek(lastWeek)];
      }
    },
    {
      label: periodLablel[PeriodPresetTypeEnum.ThisMonth],
      type: PeriodPresetTypeEnum.ThisMonth,
      getRange: (): [Date, Date] => {
        const now = new Date();
        return [startOfMonth(now), endOfMonth(now)];
      }
    },
    {
      label: periodLablel[PeriodPresetTypeEnum.ThisYear],
      type: PeriodPresetTypeEnum.ThisYear,
      getRange: (): [Date, Date] => {
        const now = new Date();
        return [startOfYear(now), endOfYear(now)];
      }
    }
  ];

  return (
    <div className={cn()}>
      <Text className={cn("title")} size="l">{t("headers.history")}</Text>
      <div className={cn("info")}>
        <div className={cn("info-icon")}>
          {!isBucket
            ? <IconFolderClosed view="ghost" size="l" />
            : <IconDataNull view="ghost" size="l" />
          }
        </div>
        <div className={cn("info-texts")}>
          <div className={cn("info-name")}>
            <Text view="secondary" size="s">{objectName}</Text>
          </div>
          <div className={cn("info-path")}>
            {description.split(/(\/)/).map((item, index) => {
              return (
                <Text key={index} view="primary" size="s">
                  {item}
                </Text>
              );
            })}
          </div>
        </div>
      </div>
      <div className={cn("controls")}>
        <div className={cn("flex-container")}>
          {hasChildren && (
            <UICheckbox
              checked={filters.includeChilds}
              label={t("texts.ShowForChildFolders")}
              onChange={() => setFilters(prev => ({ ...prev, includeChilds: !filters.includeChilds }))}
              size="xs"
            />
          )}
          <Button
            label={getLabelDateRangeButton()}
            onClick={() => setIsPopoverVisible(!isPopoverVisible)}
            view="ghost"
            size="s"
            form="round"
            ref={anchorRef}
          />
          {isPopoverVisible && (
            <Popover
              direction="downStartRight"
              offset="2xs"
              arrowOffset={0}
              isInteractive={true}
              anchorRef={anchorRef}
              equalAnchorWidth={false}
              style={{ zIndex: 10000 }}
              onClickOutside={() => setIsPopoverVisible(false)}
            >
              <CombinedDateSelector
                handleSelect={handleDateRangeSelect}
                presets={periodPresets}
              />
            </Popover>
          )}
          <Select
            style={{ zIndex: 10000 }}
            items={options}
            value={options.find((o) => o.value === filters.operationName) || options[0]}
            onChange={(item) => {
              if (item) setFilters(prev => ({ ...prev, operationName: item.value }));
            }}
            getItemKey={(item) => item.id ?? "all"}
            getItemLabel={(item) => item.label}
            size="s"
            form="round"
          />
          <UIButton
            label={t("texts.UserSelection")}
            onClick={openAddUserPanel}
          />
        </div>
      </div>
      <div className={cn("selected-filters")}>
        <SelectedFiltersPanel<FilterGroupTypeEnum> groups={selectedFilters}/>
      </div>
    </div>
  );
};