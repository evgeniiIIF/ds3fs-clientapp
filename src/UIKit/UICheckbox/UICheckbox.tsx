import { Checkbox, CheckboxProps } from "@consta/uikit/Checkbox";
import { FC } from "react";
import "./UICheckbox.scss";

type UICheckboxProps = CheckboxProps;

export const UICheckbox: FC<UICheckboxProps> = ({ size = "xs", ...props }) => {
  return <Checkbox size={size} {...props} className="ui-checkbox" />;
};
