import { Tooltip, TooltipProps } from "@consta/uikit/Tooltip";
import { FC } from "react";

export const UITooltip: FC<TooltipProps> = ({ children, ...props }) => {
  return (
    <Tooltip
      children={children}
      placeholder={undefined}
      onPointerEnterCapture={undefined}
      onPointerLeaveCapture={undefined}
      {...props}
    />
  )
}