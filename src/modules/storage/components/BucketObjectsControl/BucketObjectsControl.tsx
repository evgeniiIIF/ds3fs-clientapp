import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { Text } from "@consta/uikit/Text";
import { FileListItem } from "@modules/components";
import { BucketTreeFile, BucketTreeFolder } from "@modules/models";
import { primaryTextProps, smallTextProps } from "@share/textProps";
import { UICheckbox, UILoader, UIText } from "@UIKit";
import { FC, useEffect } from "react";

import "./BucketObjectsControl.scss";
import { useTranslation } from "react-i18next";

export interface IFileStateData {
  file: BucketTreeFile;
  value: boolean;
}
export interface IBucketObjectsControlProps {
  bucketName: string;
  selectedFolders: BucketTreeFolder[];
  folder: BucketTreeFolder | null;
  singleSelectedFile: string;
  isLoadingBucketObjects: boolean;
  onFolderClick(folder: BucketTreeFolder): void;
  onFileSelectionChanged(data: IFileStateData[]): void;
  onSelectSingleFile(fileFullName: string): void;
  handleFolderSelectionClick(
    folder: BucketTreeFolder,
    isChecked: boolean
  ): void;
  selectAllFolders: (isChecked: boolean) => void;
  setAllSelected: React.Dispatch<React.SetStateAction<boolean>>;
  allSelected: boolean;
}

export const BucketObjectsControl: FC<IBucketObjectsControlProps> = ({
  folder,
  selectedFolders,
  singleSelectedFile,
  isLoadingBucketObjects,
  allSelected,
  onFolderClick,
  onFileSelectionChanged,
  onSelectSingleFile,
  handleFolderSelectionClick,
  selectAllFolders,
  setAllSelected,
}) => {
  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
  };

  const createFolderControl = (item: BucketTreeFolder) => {
    const isChecked = selectedFolders.some(
      (selectedFolder) => item.prefix === selectedFolder.prefix
    );

    return (
      <div onClick={() => folderClick(item)} className="item-folder">
        <div className="item-folder__checkbox">
          <UICheckbox
            checked={isChecked}
            onChange={(e) => handleFolderSelectionClick(item, e.target.checked)}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
        <div className="item-folder__icon">
          {" "}
          <IconFolderClosed size="s" view="ghost" />
        </div>
        <div className="item-folder__name">
          <UIText {...primaryTextProps}>{item.name}</UIText>
        </div>
      </div>
    );
  };

  const handleFileClick = async (file: BucketTreeFile) => {
    onSelectSingleFile(file?.prefix);
  };

  const handleFileSelectionChanged = (data: IFileStateData[]) => {
    onFileSelectionChanged(data);
  };

  const createFileControl = (
    file: BucketTreeFile,
    isChecked: boolean | undefined = undefined
  ) => {
    const isSingleSelectedFile = singleSelectedFile === file.prefix;
    return (
      <FileListItem
        file={file}
        onClick={() => handleFileClick(file)}
        selectionChanged={(value: boolean) =>
          handleFileSelectionChanged([{ file, value }])
        }
        isSelected={isChecked}
        isSingleSelectedFile={isSingleSelectedFile}
      />
    );
  };

  const folders = folder?.folders ?? [];
  const files = folder?.files ?? [];

  const handleSelectionAll = (isChecked: boolean) => {
    const value = !allSelected;
    handleFileSelectionChanged(
      files.map((t) => {
        return { file: t, value };
      })
    );
    setAllSelected(isChecked);
    selectAllFolders(isChecked);
  };

  useEffect(() => {
    setAllSelected(false);
  }, [folder]);

  const { t } = useTranslation();

  return (
    <div className="bucket-objects-control">
      <div className="bucket-objects-control__top">
        <div className="bucket-objects-control-row">
          <div className="bucket-objects-control__checkbox">
            <UICheckbox
              checked={allSelected}
              onChange={(e) => handleSelectionAll(e.target.checked)}
              label={t("headers.title")}
            />
          </div>
          <div className="bucket-objects-control__date">
            <UIText {...smallTextProps}>{t("headers.modified")}</UIText>
          </div>
          <div className="bucket-objects-control__size">
            <UIText {...smallTextProps}>{t("headers.fileSize")}</UIText>
          </div>
        </div>
      </div>

      {isLoadingBucketObjects ? (
        <div className="bucket-objects-control__loader">
          <UILoader />
        </div>
      ) : files.length ? (
        <ul className="bucket-objects-control__items js-scroll-container">
          {folders.map((t, i) => {
            return (
              <li className="bucket-objects-control__item" key={t.prefix + i}>
                {createFolderControl(t)}
              </li>
            );
          })}
          {files.map((t) => {
            return (
              <li className="bucket-objects-control__item" key={t.prefix}>
                {createFileControl(t, allSelected)}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="objects-not-found">
          <Text view="primary">{t("headers.empty")}</Text>
        </div>
      )}
    </div>
  );
};
