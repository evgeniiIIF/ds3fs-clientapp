import "./FoldersBreadcrumbsControl.scss";
import {
  BucketTree,
  BucketTreeFolder,
  findParentFolder,
} from "@modules/models";
import { primaryTextProps, secondaryTextProps } from "@share/textProps";
import { UIText } from "@UIKit";
import { FC, useEffect, useState } from "react";
import { IconArrowRight } from "@consta/icons/IconArrowRight";
import { IconHome } from "@consta/icons/IconHome";
import { useTranslation } from "react-i18next";

export interface IFoldersBreadcrumbsControlProps {
  bucketTree: BucketTree;
  selectedFolder: BucketTreeFolder | null;
  selectedFileName: string;
  searchQuery: string;
  onFolderClick(folder: BucketTreeFolder | null): void;
}

export const FoldersBreadcrumbsControl: FC<IFoldersBreadcrumbsControlProps> = ({
  bucketTree,
  selectedFolder,
  onFolderClick,
  selectedFileName,
  searchQuery,
}) => {
  const { t } = useTranslation();

  const [folders, setFolders] = useState<BucketTreeFolder[]>([]);
  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
  };

  useEffect(() => {
    const result: BucketTreeFolder[] = [];
    let currFolder = selectedFolder;
    if (currFolder) {
      result.push(currFolder);
      while (currFolder) {
        currFolder = findParentFolder(bucketTree, currFolder.prefix);
        if (currFolder && currFolder.prefix) {
          result.unshift(currFolder);
        }
      }
    }
    setFolders(result);
  }, [selectedFolder, bucketTree]);

  return (
    <div className="breadcrumb-folders">
      <div
        className="breadcrumb-folders__home"
        onClick={() => onFolderClick(null)}
      >
        <IconHome view="primary" size="xs" />
      </div>
      {searchQuery ? (
        <div
          className="breadcrumb-folders__search-result"
          style={{ display: "flex", flexDirection: "row" }}
        >
          <div className="breadcrumb-folders__separator">
            <IconArrowRight view="primary" size="xs" />
          </div>
          <div className="breadcrumb-folders__item">
            <UIText {...primaryTextProps}>
              {t("search.breadcrumbs", { searchQuery })}
            </UIText>
          </div>
        </div>
      ) : (
        folders.map((t, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "row" }}>
            <div className="breadcrumb-folders__separator">
              <IconArrowRight view="primary" size="xs" />
            </div>
            <div
              className="breadcrumb-folders__item"
              onClick={() => onFolderClick(t)}
            >
              <UIText {...primaryTextProps}>{t.name}</UIText>
            </div>
          </div>
        ))
      )}
      {!searchQuery && selectedFileName && (
        <>
          <div className="breadcrumb-folders__separator">
            <IconArrowRight view="primary" size="xs" />
          </div>
          <div className="breadcrumb-folders__file-item">
            <UIText {...secondaryTextProps}>{selectedFileName}</UIText>
          </div>
        </>
      )}
    </div>
  );
};
