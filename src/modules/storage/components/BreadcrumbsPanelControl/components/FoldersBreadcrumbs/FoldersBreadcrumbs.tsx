import { primaryTextProps, secondaryTextProps } from "@share/textProps";
import { UIText } from "@UIKit";
import { FC, useEffect, useState } from "react";
import { IconArrowRight } from "@consta/icons/IconArrowRight";
import { IconHome } from "@consta/icons/IconHome";
import { Text } from "@consta/uikit/Text";
import "./FoldersBreadcrumbs.scss";
import { createFoldersArrayByPrefix, IBucketFolderViewModel } from "@storage/models/bucketFolderViewModel";

export interface IFoldersBreadcrumbsProps {
  selectedFolder: IBucketFolderViewModel | null;
  selectedFileName: string;
  searchQuery: string;
  filePropertyPart: string,
  onFolderClick(folder: IBucketFolderViewModel | null): void;
  onFileClick(): void;
}

export const FoldersBreadcrumbs: FC<IFoldersBreadcrumbsProps> = ({
  selectedFolder,
  onFolderClick,
  selectedFileName,
  filePropertyPart,
  onFileClick
}) => {
  const [folders, setFolders] = useState<IBucketFolderViewModel[]>([]);

  useEffect(() => {
    const result: IBucketFolderViewModel[] = createFoldersArrayByPrefix(selectedFolder?.prefix ?? "");
    setFolders(result);
  }, [selectedFolder]);

  const fileClickHandle = () => {
    if (filePropertyPart) {
      onFileClick();
    }
  }

  const separator = <div className="breadcrumb-folders__separator">
    <IconArrowRight view="primary" size="xs" />
  </div>;

  return (
    <>
      <div className="breadcrumb-folders__home" onClick={() => onFolderClick(null)}>
        <IconHome view="primary" size="xs" />
      </div>
      <div style={{ display: "flex", flexDirection: "row" }}>
        {separator}
      </div>
      {folders.map((t, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "row" }}>
          {i !== 0 && separator}
          <div className="breadcrumb-folders__item" onClick={() => onFolderClick(t)}>
            <UIText {...primaryTextProps}>{t.name}</UIText>
          </div>
        </div>
      ))}
      {selectedFileName && (
        <>
          {folders.length > 0 && separator}
          <div className={`breadcrumb-folders__file-item ${filePropertyPart ? "file-item-clicable" : ""}`}
            onClick={() => fileClickHandle()}>
            <UIText {...secondaryTextProps}>{selectedFileName}</UIText>
          </div>
          {filePropertyPart && separator}
          {filePropertyPart && <Text size="s" view="primary">{filePropertyPart}</Text>}
        </>
      )}
    </>
  );
};
