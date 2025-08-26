import { IconComponent } from "@consta/icons/Icon";
import { IconClose } from "@consta/icons/IconClose";
import { ChipsItem } from "@consta/uikit/Chips";
import { createClassName } from "@share/helpers/styles.helper";
import "./SelectedFiltersPanel.scss";

const cssRootName = "selected-filters-panel";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export type FilterItem = {
  id: string;
  label: string;
};

export type FilterGroup<T extends string> = {
  id: T;
  icon: IconComponent;
  items: FilterItem[];
  onClick: (itemId: string, groupId: T) => void;
};

export interface SelectedFiltersPanelProps<T extends string> {
  groups: FilterGroup<T>[];
}

export const SelectedFiltersPanel = <T extends string>({ groups }: SelectedFiltersPanelProps<T>) => {
  return (
    <div className={cn()}>
      {groups.map((group) => {
        if (!group.items.length) return;
        return (
          <div key={group.id} className={cn("group")}>
            <group.icon size="s" view="secondary" className={cn("group-icon")}/>
            <div className={cn("chips")}>
              {group.items.map((item) => (
                <ChipsItem
                  key={item.id}
                  label={item.label}
                  iconRight={IconClose}
                  onRightIconClick={() => group.onClick(item.id, group.id)}
                  size="xs"
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};