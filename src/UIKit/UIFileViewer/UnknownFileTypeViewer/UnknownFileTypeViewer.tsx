import { BucketFileInfo } from "@storage/models";
import { secondaryTextProps } from "@share/textProps";
import { UIText } from "@UIKit";
import React, { FC } from "react";
import "./UnknownFileTypeViewer.scss";

interface UnknownFileTypeViewerProps {
  fileInfo: BucketFileInfo;
}
export const UnknownFileTypeViewer: FC<UnknownFileTypeViewerProps> = ({
  fileInfo,
}) => {
  return (
    <div className="unknown-viewer">
      <div className="unknown-viewer__name">
        <UIText {...secondaryTextProps}>
          {" "}
          Для файла <span>{fileInfo.name}</span>
        </UIText>
      </div>
      <div className="unknown-viewer__text">
        <UIText {...secondaryTextProps}> Просмотр не доступен.</UIText>
      </div>
    </div>
  );
};
