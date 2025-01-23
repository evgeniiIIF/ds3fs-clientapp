import {
  TextField,
  TextFieldPropOnChange,
  TextFieldProps,
} from "@consta/uikit/TextField";
import { FC } from "react";

interface UIInputProps extends TextFieldProps<"TextField"> {
  value: string;
  onChange: TextFieldPropOnChange;
}

export const UIInput: FC<UIInputProps> = ({ onChange, ...props }) => {
  return <TextField className="ui-input" onChange={onChange} {...props} />;
};
