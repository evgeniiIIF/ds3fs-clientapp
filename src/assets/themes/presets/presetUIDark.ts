import "../Theme.css";
import "../_color/Theme_color_UIDefault.css";
import "../_color/Theme_color_UIDark.css";
import "../_control/Theme_control_UI.css";
import "../_font/Theme_font_UI.css";
import "../_size/Theme_size_UI.css";
import "../_space/Theme_space_UI.css";
import "../_shadow/Theme_shadow_UI.css";

import { ThemePreset } from "@consta/uikit/Theme";

export const presetUIDark: ThemePreset = {
  color: {
    primary: "UIDark",
    accent: "UIDefault",
    invert: "UIDefault",
  },
  control: "UI",
  font: "UI",
  size: "UI",
  space: "UI",
  shadow: "UI",
};

export const  UIDarkSelector = "Theme_color_UIDark";
