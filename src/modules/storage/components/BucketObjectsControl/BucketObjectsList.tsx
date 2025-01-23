import { FC, useEffect, MouseEvent } from "react";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { Text } from "@consta/uikit/Text";
import { BucketTreeFile, BucketTreeFolder, IBucketObjectsSource } from "@storage/models";
import { getPathNameByFilePrefix } from "@share/helpers/fileNames.helper";
import { UICheckbox, UILoader } from "@UIKit";
import { useTranslation } from "react-i18next";
import { FileListItem } from "./FileListItem/FileListItem";
import { ObjectLocationTemplate } from "./ObjectLocationTemplate/ObjectLocationTemplate";
import { IFileStateData } from "./model";
import "./BucketObjectsList.scss";

export interface IBucketObjectsListProps {
  selectedFolders: BucketTreeFolder[];
  dataSource: IBucketObjectsSource;
  singleSelectedFile: string;
  isLoading: boolean;
  onFolderClick(folder: BucketTreeFolder): void;
  onFileLocationClick(folderPrefix: string): void;
  onFileSelectionChanged(data: IFileStateData[]): void;
  onSelectSingleFile(fileFullName: string): void;
  handleFolderSelectionClick(
    folder: BucketTreeFolder,
    isChecked: boolean
  ): void;
  selectAllFolders: (isChecked: boolean) => void;
  setAllSelected: React.Dispatch<React.SetStateAction<boolean>>;
  allSelected: boolean;
  emptyFolderCaption: string;
  showFileLocation: boolean;
}

export const BucketObjectsList: FC<IBucketObjectsListProps> = ({
  dataSource,
  selectedFolders,
  singleSelectedFile,
  isLoading,
  allSelected,
  onFolderClick,
  onFileSelectionChanged,
  onSelectSingleFile,
  handleFolderSelectionClick,
  selectAllFolders,
  setAllSelected,
  emptyFolderCaption,
  showFileLocation,
  onFileLocationClick
}) => {
  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
  };

  const handleLocationClick = (e: MouseEvent<HTMLElement>, location: string) => {
    e.stopPropagation();
    if (onFileLocationClick) {
      onFileLocationClick(location);
    }
  }

  const createFolderControl = (item: BucketTreeFolder) => {
    const isChecked = selectedFolders.some(t => item.prefix === t.prefix);
    const location = getPathNameByFilePrefix(item.prefix);
    return (
      <div onClick={() => folderClick(item)} className="item-folder bucket-objects-control-row">
        <div style={{ display: "flex", alignItems: "center", gap: "9px", whiteSpace: "nowrap", cursor: "pointer", overflow: "hidden" }}>
          <div className="item-folder__checkbox">
            <UICheckbox
              checked={isChecked}
              onChange={(e) => handleFolderSelectionClick(item, e.target.checked)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          <div className="item-folder__icon">
            <IconFolderClosed size="s" view="ghost" />
          </div>
          <div className="item-folder__name">
            <Text view="primary" size="s" lineHeight="m">{item.name}</Text>
          </div>
        </div>
        <div>
        </div>
        <div>
        </div>
        {showFileLocation && <ObjectLocationTemplate onClick={(e) => handleLocationClick(e, location)} locationPrefix={location} />}
      </div>
    );
  };

  const createFileControl = (file: BucketTreeFile, isChecked: boolean | undefined = undefined) => {
    const isSingleSelectedFile = singleSelectedFile === file.prefix;
    return (
      <FileListItem
        file={file}
        showFileLocation={showFileLocation}
        onClick={() => handleFileClick(file)}
        onFileLocationClick={(location) => handleFileLocationClick(location)}
        selectionChanged={(value: boolean) => handleFileSelectionChanged([{ file, value }])}
        isSelected={isChecked}
        isSingleSelectedFile={isSingleSelectedFile}
      />
    );
  };

  const handleFileClick = async (file: BucketTreeFile) => {
    onSelectSingleFile(file?.prefix);
  };

  const handleFileLocationClick = (location: string) => {
    onFileLocationClick(location);
  }

  const handleFileSelectionChanged = (data: IFileStateData[]) => {
    onFileSelectionChanged(data);
  };

  const folders = dataSource?.folders ?? [];
  const files = dataSource?.files ?? [];

  const hasElements = folders.length || files.length;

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
  }, [dataSource]);

  const { t } = useTranslation();

  const headerText = (value: string, className: string = "") => {
    return <Text view="primary" size="xs" lineHeight="m" className={className}>{value}</Text>
  }

  return (
    <div className="bucket-objects-control">
      <div className="bucket-objects-control__headers">
        <div className="bucket-objects-control-row">
          <div className="bucket-objects-control__checkbox-header">
            <UICheckbox checked={allSelected} onChange={(e) => handleSelectionAll(e.target.checked)} />
            {headerText(t("headers.title"), "check-box-header-text")}
          </div>
          <div>
            {headerText(t("headers.modified"))}
          </div>
          <div>
            {headerText(t("headers.fileSize"))}
          </div>
          {showFileLocation && <div>
            {headerText("Расположение")}
          </div>}
        </div>
      </div>
      {hasElements ? (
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
      ) : (!isLoading && (
        <div className="objects-not-found">
          <Text view="primary">{emptyFolderCaption}</Text>
        </div>
      ))}
      {isLoading && <div className="bucket-objects-control__loader">
        <UILoader />
      </div>}
    </div>
  );
};
