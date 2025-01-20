import { IconColoredPDFModelling } from "@consta/icons/IconColoredPDFModelling";
import { IconFolderOpen } from "@consta/icons/IconFolderOpen";
import { Text } from "@consta/uikit/Text";
import { IconDocFilled } from "@consta/icons/IconDocFilled";
import { IconPhoto } from "@consta/icons/IconPhoto";
import { IconVolumeUp } from "@consta/icons/IconVolumeUp";
import {
  getDateDisplayFormat,
  getFileSizeDisplayFormat,
} from "@storage/helper";
import { BucketTreeFile } from "@storage/models";
import { primaryTextProps } from "@share/textProps";
import { UICheckbox, UIText } from "@UIKit";
import { FC, MouseEvent, useEffect, useRef, useState } from "react";
import { useTooltipVisibility } from "@share/hooks/useTooltipVisibility";
import { getPathNameByFilePrefix } from "@share/helpers/fileNames.helper";
import "./FileListItem.scss";

export interface IFileListItemProps {
  isSelected: boolean | undefined;
  isSingleSelectedFile: boolean;
  file: BucketTreeFile;
  showFileLocation?: boolean;
  onClick(): void;
  onFileLocationClick?(): void;
  selectionChanged(value: boolean): void;
}

export const FileListItem: FC<IFileListItemProps> = ({
  file,
  onClick,
  selectionChanged,
  isSelected,
  isSingleSelectedFile,
  onFileLocationClick,
  showFileLocation = false
}) => {
  const [isChecked, setIsChecked] = useState<boolean>(false);

  const handleSelectionClick = () => {
    setIsChecked(!isChecked);
    selectionChanged(!isChecked);
  };

  const getFileIcon = (format: string) => {
    format = format ?? "";
    let formatTemplate = format;
    if (format.indexOf("image/") === 0) {
      formatTemplate = "image/*";
    }
    switch (formatTemplate) {
      case "audio/mpeg":
        return <IconVolumeUp size="s" view="brand" />;
      case "image/*":
        return <IconPhoto size="s" view="brand" />;
      case "application/pdf":
        return <IconColoredPDFModelling size="s" view="brand" />;
      default:
        return <IconDocFilled size="s" view="brand" />;
    }
  };

  const preventClick = (e: MouseEvent<HTMLLabelElement>) => {
    e.stopPropagation();
  };

  useEffect(() => {
    if (isSelected !== true && isSelected !== false) {
      return;
    }

    setIsChecked(isSelected);
  }, [isSelected]);

  const sourceRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  useTooltipVisibility(sourceRef, targetRef);

  const handleLocationClick = (e: MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    if (onFileLocationClick) {
      onFileLocationClick();
    }
  }
  
  const locationPrefix = getPathNameByFilePrefix(file.prefix);

  return (
    <div
      className={`item-file bucket-objects-control-row ${isSingleSelectedFile ? "item-file--selected" : ""}`}
      onClick={onClick}
    >
      <div className="item-file__first">
        <div className="item-file__checkbox">
          <UICheckbox
            checked={isChecked}
            onChange={handleSelectionClick}
            onClick={(e) => preventClick(e)}
          />
        </div>
        <div className="item-file__icon">{getFileIcon(file.format)}</div>
        <div className="item-file__name">
          <div className="item-file__name--source" ref={sourceRef}>
            <UIText {...primaryTextProps} truncate={true}>
              {file.name}
            </UIText>
          </div>
          <div className="item-file__name--target" ref={targetRef}>
            <UIText {...primaryTextProps} truncate={true}>
              {file.name}
            </UIText>
          </div>
        </div>
      </div>
      <div className="item-file__date">
        <UIText {...primaryTextProps}>
          {getDateDisplayFormat(file.lastModifiedDate)}
        </UIText>
      </div>
      <div className="item-file__size">
        <UIText {...primaryTextProps}>
          {getFileSizeDisplayFormat(file.size)}
        </UIText>
      </div>
      {showFileLocation && <div onClick={handleLocationClick} style={{ overflow: "hidden", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "flex-start" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}><IconFolderOpen size="s" view="link" style={{ marginRight: "8px" }}></IconFolderOpen></div>
        <Text className="item-file__cell-item" view="primary" size="s" weight="regular" lineHeight="m" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {locationPrefix ? locationPrefix.replace(/\//g,  " > ") : " > "}
        </Text>
      </div>}
    </div>
  );
};
