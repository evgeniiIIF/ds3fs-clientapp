import { FC, MouseEvent, useEffect } from "react";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { UICheckbox } from "@UIKit";
import { Text } from "@consta/uikit/Text";
import { useNavigate } from "react-router";
import { getIsSelected } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import "./FolderListItem.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { addSelected, cancelSearch, removeSelected } from "@storage/slices/bucketObjects/bucketObjects-action";
import { Button } from "@consta/uikit/Button";
import { IconKebab } from "@consta/icons/IconKebab";
import { objectsExplorerService } from "@storage/services";
import { runControlAction } from "@storage/states/exploreState.service";
import { ControlAction } from "@storage/states/model";
import { useMoveFolder } from "@storage/hooks/useMoveFolder";
import { ObjectLocationTemplate } from "../ObjectLocationTemplate/ObjectLocationTemplate";

export interface IFolderListItemProps {
  folder: BucketFolder;
  showFileLocation: boolean;
  withSelection: boolean;
}

export const FolderListItem: FC<IFolderListItemProps> = ({
  folder,
  showFileLocation,
  withSelection
}) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isDragging, isOver, moveFolderRef } = useMoveFolder(folder);

  const isSelected = useAppSelector((state) => getIsSelected(state, folder));
  const { isSearch } = useAppSelector(state => state.bucketObjects.search);

  const clickHandler = () => {
    if (isSearch) dispatch(cancelSearch());
    navigate(`?prefix=${folder.prefix}`);
  };

  const selectHandler = () => {
    if (isSelected) {
      dispatch(removeSelected(folder));
    } else {
      dispatch(addSelected(folder));
    }
  };

  const contextHandler = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    runControlAction(ControlAction.SelectFolder);
    objectsExplorerService.selectSingleFolder(folder);
  };

  useEffect(() => {
    const folderRef = moveFolderRef.current;
    if (folderRef) {
      folderRef.classList.toggle("isOver", isOver);
      folderRef.classList.toggle("isDragged", isDragging);
    }
  }, [isOver, isDragging, moveFolderRef]);

  return (
    <div
      className="item-folder bucket-objects-control-row"
      onClick={clickHandler}
      ref={moveFolderRef}
    >
      <div
        className="col-to-resize"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "9px",
          whiteSpace: "nowrap",
          cursor: "pointer",
          overflow: "hidden",
        }}
      >
        {withSelection &&
          <div className="item-folder__checkbox">
            <UICheckbox
              checked={isSelected}
              onChange={selectHandler}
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
      {showFileLocation && <ObjectLocationTemplate locationPrefix={folder.prefix} />}
      <Button
        view="clear"
        onlyIcon={true}
        iconLeft={IconKebab}
        size="s"
        className="item-folder__context-button"
        onClick={contextHandler}
      />
    </div>
  );
};
