import { FC } from "react";
import { IconArrowRight } from "@consta/icons/IconArrowRight";
import { IconHome } from "@consta/icons/IconHome";
import { Text } from "@consta/uikit/Text";
import "./FoldersBreadcrumbs.scss";
import { useAppSelector } from "@storage/slices/store";
import { getBreadcrumbsFolders } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";
import { useNavigate } from "react-router";
import { runControlAction } from "@storage/states/exploreState.service";
import { ControlAction } from "@storage/states/model";

export interface IFoldersBreadcrumbsProps {
  selectedFileName: string;
  filePropertyPart: string,
  onFileClick(): void;
}

export const FoldersBreadcrumbs: FC<IFoldersBreadcrumbsProps> = ({
  selectedFileName,
  filePropertyPart,
  onFileClick
}) => {
  const folders: BucketFolder[] = useAppSelector(getBreadcrumbsFolders);
  const navigate = useNavigate();

  const fileClickHandle = () => {
    if (filePropertyPart) {
      onFileClick();
    }
  };

  const folderClickHandler = (folder: BucketFolder) => {
    runControlAction(ControlAction.CloseFileProperties);
    navigate(`?prefix=${folder.prefix}`);
  };
  
  const rootClickHandler = () => {
    runControlAction(ControlAction.CloseFileProperties);
    navigate("?");
  };

  const separator = <div className="breadcrumb-folders__separator">
    <IconArrowRight view="primary" size="xs" />
  </div>;

  return (
    <>
      <div className="breadcrumb-folders__home" onClick={rootClickHandler}>
        <IconHome size="s" />
      </div>
      <div style={{ display: "flex", flexDirection: "row" }}>
        {separator}
      </div>
      {folders.map((folder, index) => (
        <div key={index} style={{ display: "flex", flexDirection: "row" }}>
          {index !== 0 && separator}
          <div className="breadcrumb-folders__item" onClick={() => folderClickHandler(folder)}>
            <Text size="s">{folder.name}</Text>
          </div>
        </div>
      ))}
      {selectedFileName && (
        <>
          {folders.length > 0 && separator}
          <div className={`breadcrumb-folders__file-item ${filePropertyPart ? "file-item-clicable" : ""}`}
            onClick={() => fileClickHandle()}>
            <Text size="s">{selectedFileName}</Text>
          </div>
          {filePropertyPart && separator}
          {filePropertyPart && <Text size="s">{filePropertyPart}</Text>}
        </>
      )}
    </>
  );
};
