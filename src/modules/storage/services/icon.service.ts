import icons from "../../../assets/icons/icons.config.json";
import userIcons from "../../../assets/icons/userIconSettings/icons.config.json";

export interface IconItem {
  extension: string | string[];
  icon: string;
  isGlobal?: boolean;
}

export interface IconGroup {
  [K: string]: IconItem[];
}

class IconService {
  private icons = icons as IconGroup;
  private userIcons = userIcons as IconGroup;

  private findIcon(ext: string, group: string, isGlobalIcons?: boolean): IconItem | undefined {
    const icons = isGlobalIcons ? this.icons : this.userIcons;

    const icon = icons[group]?.find((t) => (
      typeof t.extension === "string" ? t.extension === ext : t.extension.includes(ext)
    )) ?? icons[group]?.find(t => t.extension === "*");

    return icon ? { ...icon, isGlobal: isGlobalIcons } : undefined;
  }

  private requireIcon(iconName: string, isGlobalIcon: boolean = false): string | undefined {
    try {
      if (isGlobalIcon) {
        return require(`../../../assets/icons/${iconName}`);
      }

      return require(`../../../assets/icons/userIconSettings/${iconName}`);
    } catch {
      return undefined;
    }
  }

  public getIcon(ext: string, group: string, isGlobalIcons?: boolean): string | undefined {
    const iconItem = this.findIcon(ext, group, isGlobalIcons);

    if (!iconItem && !isGlobalIcons) {
      return this.getIcon(ext, group, true);
    }

    if (iconItem) {
      const icon = this.requireIcon(iconItem.icon, isGlobalIcons);
      return !icon && !isGlobalIcons ? this.getIcon(ext, group, true) : icon;
    }
  }
}

export const iconService = new IconService();