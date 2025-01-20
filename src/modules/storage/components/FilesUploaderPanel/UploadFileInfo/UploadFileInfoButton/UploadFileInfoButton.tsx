import { UploadInfoItem } from "@storage/components";
import { FC } from "react";
import "./UploadFileInfoButton.scss";

interface UploadFileInfoButtonProps {
  item: UploadInfoItem;
}
export const UploadFileInfoButton: FC<UploadFileInfoButtonProps> = ({
  item,
}) => {
  return (
    <button className="upload-file-info-button" onClick={item.handler}>
      <item.icon size="s" />
    </button>
  );
};
