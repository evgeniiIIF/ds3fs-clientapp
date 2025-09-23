import iconMock from "../../../assets/icons/icons.config.json";

export interface IconItem {
  extension: string | string[];
  icon: string;
}

export interface IconGroup {
  [K: string]: IconItem[];
}

class IconService {
  private icons = iconMock as IconGroup;

  private findIcon(ext: string, group: keyof IconGroup) {
    const current = this.icons[group].find((t) => {
      if (typeof t.extension === "string") {
        return t.extension === ext;
      }

      return t.extension.includes(ext);
    });

    return current;
  }

  public getIconName(ext: string, group: keyof IconGroup) {
    const current = this.findIcon(ext, group);
    if (current) return current.icon;
  }
}

export const iconService = new IconService();