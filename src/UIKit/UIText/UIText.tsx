import { Text, TextProps } from "@consta/uikit/Text";
import { FC, ReactNode } from "react";

interface UITextProps extends TextProps {
  children?: ReactNode;
}
export const UIText: FC<UITextProps> = ({ children, ...props }) => {
  return (
    <Text className="ui-text" {...props}>
      {children}
    </Text>
  );
};
