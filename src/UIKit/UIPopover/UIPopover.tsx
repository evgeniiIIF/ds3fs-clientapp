import { Popover, PopoverProps } from "@consta/uikit/Popover"
import { FC } from "react"

export const UIPopover: FC<PopoverProps> = ({ ...props }) => {
  return (
    <Popover
      {...props}
    />
  )
}