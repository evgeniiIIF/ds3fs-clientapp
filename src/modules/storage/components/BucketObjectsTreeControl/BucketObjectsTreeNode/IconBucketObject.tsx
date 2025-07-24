import { FC } from "react";
import { IconProps } from "@consta/icons/Icon";
import { IconDataNull } from "@consta/icons/IconDataNull";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { IconFolderOpen } from "@consta/icons/IconFolderOpen";

interface IconBucketObjectProps extends IconProps {
  isOpen?: boolean;
  isBucket?: boolean
}

export const IconBucketObject: FC<IconBucketObjectProps> = ({
  isOpen = false,
  isBucket = false,
  ...props
}) => {
  if (isBucket) return <IconDataNull {...props} />;
    
  if (isOpen) return <IconFolderOpen {...props} />;
  else return <IconFolderClosed {...props} />;
};