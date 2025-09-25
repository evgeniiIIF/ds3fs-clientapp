import icons from "../../../assets/icons/icons.config.json";
import userIcons from "../../../assets/icons/userIconSettings/icons.config.json";

export interface IconItem {
  extension: string | string[];
  icon: string;
}

export interface IconGroup {
  [K: string]: IconItem[];
}

class IconService {
  private icons = icons as IconGroup;
  private userIcons = userIcons as IconGroup;

  private findIcon(ext: string, group: keyof IconGroup, isGlobalIcons: boolean = false): IconItem | undefined {
    const icons = isGlobalIcons ? this.icons : this.userIcons;

    const icon = icons[group].find((t) => (
      typeof t.extension === "string" ? t.extension === ext : t.extension.includes(ext)
    )) ?? icons[group].find(t => t.extension === "*");

    if (!icon && !isGlobalIcons) {
      return this.findIcon(ext, group, true);
    }

    return icon;
  }

  public getIconName(ext: string, group: keyof IconGroup) {
    const current = this.findIcon(ext, group);
    return current?.icon;
  }
}

export const iconService = new IconService();