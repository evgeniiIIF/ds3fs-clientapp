import { FC, SyntheticEvent, useEffect, useState } from "react";
import { Text } from "@consta/uikit/Text";
import { BucketTreeFile, BucketTreeFolder } from "@storage/models";
import { SortDirection } from "@storage/helper/comparison.helper";
import { getPathNameByFilePrefix } from "@share/helpers/fileNames.helper";
import { BucketFile, BucketFolder, getCurrentObject } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { UICheckbox, UILoader } from "@UIKit";
import { IconSelectOpen } from "@consta/icons/IconSelectOpen";
import { IconSelect } from "@consta/icons/IconSelect";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "@storage/slices/store";
import { FileListItem } from "./FileListItem/FileListItem";
import { IFileStateData } from "./model";
import { FolderListItem } from "./FolderListItem/FolderListItem";
import "./BucketObjectsList.scss";

export interface IBucketObjectsListProps {
  selectedFolders: BucketTreeFolder[];
  singleSelectedFile: string;
  isLoading: boolean;
  onLocationClick(folderPrefix: string): void;
  onFileSelectionChanged(data: IFileStateData[]): void;
  onSelectSingleFile(fileFullName: string): void;
  handleFolderSelectionClick(
    folder: BucketTreeFolder,
    isChecked: boolean
  ): void;
  selectAllFolders: (isChecked: boolean) => void;
  setAllSelected: (value: boolean) => void;
  allSelected: boolean;
  emptyFolderCaption: string;
  showFileLocation: boolean;
  withSelection: boolean;
}

type FileColumnType = "name" | "date" | "size" | "prefix";
type ColumnSort = { column: FileColumnType, direction: SortDirection };
const defaultSorting: ColumnSort = { column: "name", direction: SortDirection.Asc };

export const BucketObjectsList: FC<IBucketObjectsListProps> = ({
  selectedFolders,
  singleSelectedFile,
  isLoading,
  allSelected,
  onFileSelectionChanged,
  onSelectSingleFile,
  handleFolderSelectionClick,
  selectAllFolders,
  setAllSelected,
  emptyFolderCaption,
  showFileLocation,
  onLocationClick,
  withSelection
}) => {
  const currentObject: BucketFolder = useAppSelector(getCurrentObject);

  const [sorting, setSorting] = useState<ColumnSort>(defaultSorting);
  const [sortedFolder, setSortedFolder] = useState<BucketTreeFolder[]>([]);

  const createFolderControl = (folder: BucketTreeFolder) => {
    const isChecked = selectedFolders.some(t => folder.prefix === t.prefix);
    const location = getPathNameByFilePrefix(folder.prefix);

    return (
      <FolderListItem
        folder={folder}
        onLocationClick={onLocationClick}
        showFileLocation={showFileLocation}
        handleFolderSelectionClick={handleFolderSelectionClick}
        isChecked={isChecked}
        location={location}
        withSelection={withSelection}
      />
    );
  };

  const createFileControl = (file: BucketTreeFile, isChecked: boolean | undefined = undefined) => {
    const isSingleSelectedFile = singleSelectedFile === file.prefix;

    return (
      <FileListItem
        file={file}
        showFileLocation={showFileLocation}
        onClick={() => handleFileClick(file)}
        onLocationClick={onLocationClick}
        selectionChanged={(value: boolean) => handleFileSelectionChanged([{ file, value }])}
        isSelected={isChecked}
        isSingleSelectedFile={isSingleSelectedFile}
        showSelectBox={withSelection}
      />
    );
  };

  const handleFileClick = async (file: BucketFile) => {
    onSelectSingleFile(file?.prefix);
  };

  const handleFileSelectionChanged = (data: IFileStateData[]) => {
    onFileSelectionChanged(data);
  };

  useEffect(() => {
    if (!showFileLocation) {
      setSorting(defaultSorting);
    }
  }, [showFileLocation]);

  const handleSortToggle = (column: FileColumnType) => {
    if (sorting.column === column) {
      if (sorting.direction === SortDirection.Asc) {
        setSorting({ column: column, direction: SortDirection.Desc });
      } else if (sorting.direction === SortDirection.Desc) {
        setSorting({ column: column, direction: SortDirection.Asc });
      }
    } else {
      setSorting({ column: column, direction: SortDirection.Asc });
    }
  };

  const columnSortButton = (column: FileColumnType) => {
    const isActiveSortColumn = sorting.column === column;
    const isAsc = isActiveSortColumn && sorting.direction === SortDirection.Asc;
    const isDesc = isActiveSortColumn && sorting.direction === SortDirection.Desc;

    return <div className="sort-btn">
      <IconSelectOpen size="xs" view={isAsc ? "secondary" : "disabled"} />
      <IconSelect size="xs" view={isDesc ? "secondary" : "disabled"} />
    </div>;
  };

  const handleSelectionAll = (isChecked: boolean) => {
    /* Сделать все объекты выделенными */
    // const value = !allSelected;
    // handleFileSelectionChanged(
    //   sortedFiles.map((t) => {
    //     return { file: t, value };
    //   })
    // );
    // setAllSelected(isChecked);
    // selectAllFolders(isChecked);
  };

  useEffect(() => {
    setAllSelected(false);
  }, [currentObject, setAllSelected]);

  const { t } = useTranslation();

  const headerText = (value: string, className: string = "") => {
    return <Text view="primary" size="xs" lineHeight="m" className={className}>{value}</Text>;
  };

  const [dragColumn, setDragColumn] = useState<{ startPos: number, startWidth: number, index: number } | undefined>(undefined);

  const changeCssRules = (index: number, newWidth: number) => {
    const stylesheet = document.styleSheets[0]; // находим файл стилей (всё равно какой так как мы его не очищаем)
    const selector = `.bucket-objects-control-row > .col-to-resize:nth-child(${index})`; // селектор по которому будем проверять есть ли правило и добовлять
    const style = `${selector} {width: ${newWidth}px; flex: 0 0 auto}`; // записываем новую ширину по сравнению положения курсора с стартовой кординатой
    const ruleIndex = Array.from(stylesheet.cssRules).findIndex((item) => item.cssText.indexOf(selector) !== -1); // находим индекс изменяемого правила
    if (ruleIndex !== -1) {
      stylesheet.deleteRule(ruleIndex); // удаляем старое правило прежде чем записать новое
      stylesheet.insertRule(style, ruleIndex);
    } else {
      stylesheet.insertRule(style, stylesheet.cssRules.length);
    }
  };

  const handleMouseDown = (ev: SyntheticEvent<HTMLDivElement, MouseEvent>, index: number) => {
    if (ev.target) {
      ev.currentTarget.classList.add("dragged");
      const parentWidth = ev.currentTarget.closest(".col-to-resize")?.clientWidth; // запоминаем ширину колонки
      const allColl = ev.currentTarget.closest(".col-to-resize")?.parentNode?.children;
      if (index > 1) {
        for (let i = 0; i < index - 1; i++) {
          const newWidth = allColl?.[i].clientWidth;
          if (newWidth) {
            changeCssRules((i + 1), newWidth);
          }
        }
      }
      setDragColumn({ startPos: ev.nativeEvent.screenX, startWidth: parentWidth ? parentWidth : 0, index: index }); // записываем стартовые параметры
    }
  };

  const handleMouseMove = (ev: SyntheticEvent<HTMLDivElement, MouseEvent>) => {
    if (dragColumn) {
      const newWidth = dragColumn.startWidth + (ev.nativeEvent.screenX - dragColumn.startPos);
      changeCssRules((dragColumn.index), newWidth);
    }
  };

  const handleMouseUp = (ev: SyntheticEvent<HTMLDivElement, MouseEvent>) => {
    ev.currentTarget.classList.remove("dragged");
    setDragColumn(undefined);
  };

  const draggableEdge = (index: number) => {
    return (
      <div className="bucket-objects-control-row__edge"
        onMouseDown={(e) => handleMouseDown(e, index)}
        onMouseMove={(e) => handleMouseMove(e)}
        onMouseUp={(e) => handleMouseUp(e)}
        onMouseLeave={(e) => handleMouseUp(e)}
      >
        <div className="bucket-objects-control-row__edge__line"></div>
      </div>
    );
  };

  const count = (currentObject?.files ?? []).length + (currentObject?.folders ?? []).length;

  return (
    <div className="bucket-objects-control">
      <div className="bucket-objects-control__headers">
        <div className="bucket-objects-control-row">
          <div className="bucket-objects-control__checkbox-header col-to-resize">
            {withSelection &&
              <UICheckbox checked={allSelected} onChange={(e) => handleSelectionAll(e.target.checked)} />
            }
            <div className="sort-wrap" onClick={() => handleSortToggle("name")}>
              {columnSortButton("name")}
              {headerText(t("headers.title"), "check-box-header-text")}
            </div>
            {draggableEdge(1)}
          </div>
          <div className="bucket-objects-control-row__col col-to-resize">
            <div className="sort-wrap" onClick={() => handleSortToggle("date")}>
              {columnSortButton("date")}
              {headerText(t("headers.modified"))}
            </div>
            {draggableEdge(2)}
          </div>
          <div className="bucket-objects-control-row__col col-to-resize">
            <div className="sort-wrap" onClick={() => handleSortToggle("size")}>
              {columnSortButton("size")}
              {headerText(t("headers.fileSize"))}
            </div>
            {showFileLocation &&
              draggableEdge(3)
            }
          </div>
          {showFileLocation && <div className="col-to-resize">
            <div className="sort-wrap" onClick={() => handleSortToggle("prefix")}>
              {columnSortButton("prefix")}
              {headerText("Расположение")}
            </div>
          </div>}
        </div>
      </div>
      {(currentObject.folders.length || currentObject.files.length) ? (
        <ul className="bucket-objects-control__items js-scroll-container">
          {currentObject.folders.map((folder, i) => {
            return (
              <li className="bucket-objects-control__item" key={folder.prefix + i}>
                <FolderListItem
                  folder={folder}
                  onLocationClick={onLocationClick}
                  showFileLocation={showFileLocation}
                  handleFolderSelectionClick={handleFolderSelectionClick}
                  isChecked={/* isChecked */ false}
                  location={getPathNameByFilePrefix(folder.prefix)}
                  withSelection={withSelection}
                />
              </li>
            );
          })}
          {currentObject.files.map((file) => {
            return (
              <li className="bucket-objects-control__item" key={file.prefix}>
                <FileListItem
                  file={file}
                  showFileLocation={showFileLocation}
                  onClick={() => handleFileClick(file)}
                  onLocationClick={onLocationClick}
                  selectionChanged={(value: boolean) => handleFileSelectionChanged([{ file, value }])}
                  isSelected={/* isChecked */ false}
                  isSingleSelectedFile={/* isSingleSelectedFile */ false}
                  showSelectBox={withSelection}
                />
              </li>
            );
          })}
        </ul>
      ) : (!isLoading && count === 0 && (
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
