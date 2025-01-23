import { Text, TextProps } from "@consta/uikit/Text";
import { FC, ReactNode } from "react";

interface UITextProps extends TextProps {
  children?: ReactNode;
  className?: string;
}
export const UIText: FC<UITextProps> = ({ children, className, ...props }) => {
  return (
    <Text className={`ui-text ${className}`} {...props}>
      {children}
    </Text>
  );
};
