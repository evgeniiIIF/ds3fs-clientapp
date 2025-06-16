import { FC, MouseEvent, useEffect, useRef, useState } from "react";
import { IconColoredPDFModelling } from "@consta/icons/IconColoredPDFModelling";
import { IconDocFilled } from "@consta/icons/IconDocFilled";
import { IconPhoto } from "@consta/icons/IconPhoto";
import { IconVolumeUp } from "@consta/icons/IconVolumeUp";
import { getDateDisplayFormat, getFileSizeDisplayFormat } from "@storage/helper/ui.helper";
import { primaryTextProps } from "@share/textProps";
import { UICheckbox, UIText } from "@UIKit";
import { getPathNameByFilePrefix } from "@share/helpers/fileNames.helper";
import { BucketFile } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { useTooltipVisibility } from "@share/hooks/useTooltipVisibility";
import { ObjectLocationTemplate } from "../ObjectLocationTemplate/ObjectLocationTemplate";
import "./FileListItem.scss";

export interface IFileListItemProps {
  isSelected: boolean | undefined;
  isSingleSelectedFile: boolean;
  selectionChanged(value: boolean): void;
  file: BucketFile;
  showFileLocation?: boolean;
  onClick(): void;
  onLocationClick(location: string): void;
  showSelectBox: boolean;
}

export const FileListItem: FC<IFileListItemProps> = ({
  file,
  onClick,
  selectionChanged,
  isSelected,
  isSingleSelectedFile,
  onLocationClick,
  showFileLocation = false,
  showSelectBox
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

  const locationPrefix = getPathNameByFilePrefix(file.prefix);

  return (
    <div
      className={`item-file bucket-objects-control-row ${isSingleSelectedFile ? "item-file--selected" : ""}`}
      onClick={onClick}
    >
      <div className="item-file__first col-to-resize">
        {showSelectBox &&
          <div className="item-file__checkbox">
            <UICheckbox
              checked={isChecked}
              onChange={handleSelectionClick}
              onClick={(e) => preventClick(e)}
            />
          </div>
        }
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
      <div className="item-file__date col-to-resize">
        <UIText {...primaryTextProps}>
          {getDateDisplayFormat(file.lastModifiedDate)}
        </UIText>
      </div>
      <div className="item-file__size col-to-resize">
        <UIText {...primaryTextProps}>
          {getFileSizeDisplayFormat(file.size)}
        </UIText>
      </div>
      {showFileLocation && <ObjectLocationTemplate onClick={() => onLocationClick(locationPrefix)} locationPrefix={locationPrefix} />}
    </div>
  );
};
