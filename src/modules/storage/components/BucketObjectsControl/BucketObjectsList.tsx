import { FC, SyntheticEvent, useCallback, useEffect, useState } from "react";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { Text } from "@consta/uikit/Text";
import { BucketTreeFile, BucketTreeFolder, IBucketObjectsSource } from "@storage/models";
import { comparePrefixes, compareValues, SortDirection } from "@storage/helper/comparison.helper";
import { getPathNameByFilePrefix } from "@share/helpers/fileNames.helper";
import { UICheckbox, UILoader } from "@UIKit";
import { IconSelectOpen } from "@consta/icons/IconSelectOpen";
import { IconSelect } from "@consta/icons/IconSelect";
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
  onLocationClick,
  withSelection
}) => {
  const [sorting, setSorting] = useState<ColumnSort>(defaultSorting);
  const [sortedFiles, setSortedFiles] = useState<BucketTreeFile[]>([]);
  const [sortedFolder, setSortedFolder] = useState<BucketTreeFolder[]>([]);

  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
  };

  const createFolderControl = (item: BucketTreeFolder) => {
    const isChecked = selectedFolders.some(t => item.prefix === t.prefix);
    const location = getPathNameByFilePrefix(item.prefix);
    return (
      <div onClick={() => folderClick(item)} className="item-folder bucket-objects-control-row ">
        <div className="col-to-resize" style={{ display: "flex", alignItems: "center", gap: "9px", whiteSpace: "nowrap", cursor: "pointer", overflow: "hidden" }}>
          {withSelection &&
            <div className="item-folder__checkbox">
              <UICheckbox
                checked={isChecked}
                onChange={(e) => handleFolderSelectionClick(item, e.target.checked)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          }
          <div className="item-folder__icon">
            <IconFolderClosed size="s" view="ghost" />
          </div>
          <div className="item-folder__name">
            <Text view="primary" size="s" lineHeight="m">{item.name}</Text>
          </div>
        </div>
        <div className="col-to-resize">
        </div>
        <div className="col-to-resize">
        </div>
        {showFileLocation && <ObjectLocationTemplate onClick={() => onLocationClick(location)} locationPrefix={location} />}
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
        onLocationClick={onLocationClick}
        selectionChanged={(value: boolean) => handleFileSelectionChanged([{ file, value }])}
        isSelected={isChecked}
        isSingleSelectedFile={isSingleSelectedFile}
        showSelectBox={withSelection}
      />
    );
  };

  const handleFileClick = async (file: BucketTreeFile) => {
    onSelectSingleFile(file?.prefix);
  };

  const handleFileSelectionChanged = (data: IFileStateData[]) => {
    onFileSelectionChanged(data);
  };

  useEffect(() => {
    if (!showFileLocation) {
      setSorting(defaultSorting);
    }
  }, [showFileLocation])

  const getFileSort = useCallback((a: BucketTreeFile, b: BucketTreeFile) => {
    switch (sorting.column) {
      case "name":
        return compareValues(a.name, b.name, sorting.direction);
      case "size":
        return compareValues(a.size, b.size, sorting.direction);
      case "prefix":
        return comparePrefixes(a.prefix, b.prefix, sorting.direction);
      case "date":
        return compareValues(a.lastModifiedDate, b.lastModifiedDate, sorting.direction);
      default:
        return 0
    }
  }, [sorting]);

  const getFolderSort = useCallback((a: BucketTreeFolder, b: BucketTreeFolder) => {
    switch (sorting.column) {
      case "name":
        return compareValues(a.name, b.name, sorting.direction);
      case "prefix":
        return comparePrefixes(a.prefix, b.prefix, sorting.direction);        
      case "date":
      case "size":
        return compareValues(a.name, b.name, SortDirection.Asc);
      default:
        return 0
    }
  }, [sorting]);

  useEffect(() => {
    setSortedFiles([...(dataSource?.files ?? [])].sort(getFileSort));
  }, [dataSource.files, getFileSort])

  useEffect(() => {
    setSortedFolder([...(dataSource?.folders ?? [])].sort(getFolderSort));
  }, [dataSource?.folders, getFolderSort])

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
  }

  const columnSortButton = (column: FileColumnType) => {
    const isActiveSortColumn = sorting.column === column;
    const isAsc = isActiveSortColumn && sorting.direction === SortDirection.Asc;
    const isDesc = isActiveSortColumn && sorting.direction === SortDirection.Desc;

    return <div className="sort-btn">
      <IconSelectOpen size="xs" view={isAsc ? "secondary" : "disabled"} />
      <IconSelect size="xs" view={isDesc ? "secondary" : "disabled"} />
    </div>
  }

  const handleSelectionAll = (isChecked: boolean) => {
    const value = !allSelected;
    handleFileSelectionChanged(
      sortedFiles.map((t) => {
        return { file: t, value };
      })
    );
    setAllSelected(isChecked);
    selectAllFolders(isChecked);
  };

  useEffect(() => {
    setAllSelected(false);
  }, [dataSource, setAllSelected]);

  const { t } = useTranslation();

  const headerText = (value: string, className: string = "") => {
    return <Text view="primary" size="xs" lineHeight="m" className={className}>{value}</Text>
  }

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
  }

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
  }

  const handleMouseMove = (ev: SyntheticEvent<HTMLDivElement, MouseEvent>) => {
    if (dragColumn) {
      const newWidth = dragColumn.startWidth + (ev.nativeEvent.screenX - dragColumn.startPos);
      changeCssRules((dragColumn.index), newWidth);
    }
  }

  const handleMouseUp = (ev: SyntheticEvent<HTMLDivElement, MouseEvent>) => {
    ev.currentTarget.classList.remove("dragged");
    setDragColumn(undefined)
  }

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
    )
  }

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
      {(sortedFolder.length || sortedFiles.length) ? (
        <ul className="bucket-objects-control__items js-scroll-container">
          {sortedFolder.map((t, i) => {
            return (
              <li className="bucket-objects-control__item" key={t.prefix + i}>
                {createFolderControl(t)}
              </li>
            );
          })}
          {sortedFiles.map((t) => {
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
