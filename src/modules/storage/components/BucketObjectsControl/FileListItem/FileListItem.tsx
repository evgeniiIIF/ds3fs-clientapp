import { FC, useRef } from "react";
import { IconColoredPDFModelling } from "@consta/icons/IconColoredPDFModelling";
import { IconDocFilled } from "@consta/icons/IconDocFilled";
import { IconPhoto } from "@consta/icons/IconPhoto";
import { IconVolumeUp } from "@consta/icons/IconVolumeUp";
import { getFileSizeDisplayFormat } from "@storage/helper/ui.helper";
import { primaryTextProps } from "@share/textProps";
import { UICheckbox, UIText } from "@UIKit";
import { getPathNameByFilePrefix } from "@share/helpers/fileNames.helper";
import { getFullDateTimeDisplayFormat } from "@share/helpers";
import { getIsSelected } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { BucketFile } from "@storage/slices/bucketObjects/bucketObjects-types";
import { useTooltipVisibility } from "@share/hooks/useTooltipVisibility";
import "./FileListItem.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { removeSelected, addSelected } from "@storage/slices/bucketObjects/bucketObjects-action";
import { ObjectLocationTemplate } from "../ObjectLocationTemplate/ObjectLocationTemplate";

export interface IFileListItemProps {
  file: BucketFile;
  onClick(): void;
  isSingleSelectedFile: boolean;
  showFileLocation?: boolean;
  showSelectBox: boolean;
}

export const FileListItem: FC<IFileListItemProps> = ({
  file,
  onClick,
  isSingleSelectedFile,
  showFileLocation = false,
  showSelectBox
}) => {
  const dispatch = useAppDispatch();
  const isSelected = useAppSelector((state) => getIsSelected(state, file));

  const selectHandler = () => {
    if (isSelected) {
      dispatch(removeSelected(file));
    } else {
      dispatch(addSelected(file));
    }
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

  const sourceRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  useTooltipVisibility(sourceRef, targetRef);

  return (
    <div
      className={`item-file bucket-objects-control-row ${isSingleSelectedFile ? "item-file--selected" : ""}`}
      onClick={onClick}
    >
      <div className="item-file__first col-to-resize">
        {showSelectBox &&
          <div className="item-file__checkbox">
            <UICheckbox
              checked={isSelected}
              onChange={selectHandler}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        }
        <div className="item-file__icon">{getFileIcon(file.contentType)}</div>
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
          {getFullDateTimeDisplayFormat(file.lastModifiedDate)}
        </UIText>
      </div>
      <div className="item-file__size col-to-resize">
        <UIText {...primaryTextProps}>
          {getFileSizeDisplayFormat(file.size)}
        </UIText>
      </div>
      {showFileLocation && <ObjectLocationTemplate locationPrefix={getPathNameByFilePrefix(file.prefix)} />}
    </div>
  );
};
