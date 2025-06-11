import { FC } from "react";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { BucketTreeFolder } from "@storage/models";
import { UICheckbox } from "@UIKit";
import { Text } from "@consta/uikit/Text";
import { Link } from "react-router";
import { ObjectLocationTemplate } from "../ObjectLocationTemplate/ObjectLocationTemplate";
import "./FolderListItem.scss";

export interface IFolderListItemProps {
  folder: BucketTreeFolder;
  onLocationClick(folderPrefix: string): void;
  showFileLocation: boolean;
  handleFolderSelectionClick(
    folder: BucketTreeFolder,
    isChecked: boolean
  ): void;
  isChecked: boolean;
  location: string;
  withSelection: boolean;
}

export const FolderListItem: FC<IFolderListItemProps> = ({
  folder,
  onLocationClick,
  showFileLocation,
  handleFolderSelectionClick,
  isChecked,
  location,
  withSelection
}) => {
  return (
    <Link to={`?prefix=${folder.prefix}`} className="item-folder bucket-objects-control-row">
      <div className="col-to-resize" style={{ display: "flex", alignItems: "center", gap: "9px", whiteSpace: "nowrap", cursor: "pointer", overflow: "hidden" }}>
        {withSelection &&
          <div className="item-folder__checkbox">
            <UICheckbox
              checked={isChecked}
              onChange={(e) => handleFolderSelectionClick(folder, e.target.checked)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        }
        <div className="item-folder__icon">
          <IconFolderClosed size="s" view="ghost" />
        </div>
        <div className="item-folder__name">
          <Text view="primary" size="s" lineHeight="m">{folder.name}</Text>
        </div>
      </div>
      <div className="col-to-resize">
      </div>
      <div className="col-to-resize">
      </div>
      {showFileLocation && <ObjectLocationTemplate onClick={() => onLocationClick(location)} locationPrefix={location} />}
    </Link>
  );
};
