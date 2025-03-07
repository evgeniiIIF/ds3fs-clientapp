import { FC, SyntheticEvent, useEffect, useState } from "react";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { Text } from "@consta/uikit/Text";
import { BucketTreeFile, BucketTreeFolder, IBucketObjectsSource } from "@storage/models";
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
}
type FileColumnType = "name" | "date" | "size" | "prefix";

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
  onLocationClick
}) => {
  const folderClick = (folder: BucketTreeFolder) => {
    onFolderClick(folder);
  };

  const createFolderControl = (item: BucketTreeFolder) => {
    const isChecked = selectedFolders.some(t => item.prefix === t.prefix);
    const location = getPathNameByFilePrefix(item.prefix);
    return (
      <div onClick={() => folderClick(item)} className="item-folder bucket-objects-control-row ">
        <div className="col-to-resize" style={{ display: "flex", alignItems: "center", gap: "9px", whiteSpace: "nowrap", cursor: "pointer", overflow: "hidden" }}>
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
      />
    );
  };

  const handleFileClick = async (file: BucketTreeFile) => {
    onSelectSingleFile(file?.prefix);
  };

  const handleFileSelectionChanged = (data: IFileStateData[]) => {
    onFileSelectionChanged(data);
  };
  const checkAB = (checkA: string | number | Date, checkB: string | number | Date, direction: string) => {
    const valA = direction === "Asc" ? checkA : checkB;
    const valB = direction === "Asc" ? checkB : checkA;
    const getFirstNumber = (input: string) => {
      const match = input.match(/^(\d+)/);
      return match ? parseInt(match[1], 10) : input;
    }
    if (typeof valA === "string" && typeof valB === "string") {
      if (getFirstNumber(valA) < getFirstNumber(valB)) {
        return -1
      } else if (getFirstNumber(valA) > getFirstNumber(valB)) {
        return 1
      } else {
        if (valA < valB) {
          return -1
        } else if (valA > valB) {
          return 1
        }
        return 0
      }
    }
    if (valA < valB) {
      return -1
    } else if (valA > valB) {
      return 1
    }
    return 0
  }
  const getFileSort = (a: BucketTreeFile, b: BucketTreeFile) => {
    switch (sortProps.column) {
      case "name":
        return checkAB(a.name, b.name, sortProps.direction);
      case "size":
        return checkAB(a.size, b.size, sortProps.direction);
      case "prefix":
        if (showFileLocation) {
          return checkAB(a.prefix, b.prefix, sortProps.direction);
        }
        return checkAB(a.name, b.name, "Asc");
      case "date":
        return checkAB(a.lastModifiedDate, b.lastModifiedDate, sortProps.direction);
      default:
        return 0
    }
  }
  const getFolderSort = (a: BucketTreeFolder, b: BucketTreeFolder) => {
    switch (sortProps.column) {
      case "name":
        return checkAB(a.name, b.name, sortProps.direction);
      case "prefix":
        if (showFileLocation) {
          return checkAB(a.prefix, b.prefix, sortProps.direction);
        }
        return checkAB(a.name, b.name, "Asc");
      case "date":
      case "size":
        return checkAB(a.name, b.name, "Asc");
      default:
        return 0
    }
  }

  const defaultSortProps: { column: FileColumnType, direction: "Asc" | "Desc" } = { column: "name", direction: "Asc" } // сюда можно будет записать сохранёные настройки сортировки для конкретных папок
  const [sortProps, setSortProps] = useState<typeof defaultSortProps>(defaultSortProps);
  const folders = dataSource?.folders ?? [];
  const files = dataSource?.files ?? [];
  const [sortedFiles, setSortedFiles] = useState<BucketTreeFile[]>(files.sort(getFileSort));
  const [sortedFolder, setSortedFolder] = useState<BucketTreeFolder[]>(folders.sort(getFolderSort));

  useEffect(() => {
    if (dataSource && dataSource.files) {
      setSortedFiles(files.sort(getFileSort));
    }
  }, [files])
  useEffect(() => {
    if (dataSource && dataSource.folders) {
      setSortedFolder(folders.sort(getFolderSort));
    }
  }, [folders])

  const handleSortToggle = (column: FileColumnType) => {
    if (sortProps.column === column) {
      if (sortProps.direction === "Asc") {
        setSortProps({ column: column, direction: "Desc" });
      } else if (sortProps.direction === "Desc") {
        setSortProps(defaultSortProps); // нужно решить как сортировать по умолчанию или по имени вопрос станет актуальным с появлением сохранения сортировки
      }
    } else {
      setSortProps({ column: column, direction: "Asc" });
    }
  }
  const sortBtn = (name: FileColumnType) => {
    const checkProps = (direction: "Asc" | "Desc") => {
      return (sortProps.column === name && sortProps.direction === direction);
    }
    return <div className="sort-btn">
      <IconSelectOpen size="xs" view={checkProps("Asc") ? "secondary" : "disabled"} />
      <IconSelect size="xs" view={checkProps("Desc") ? "secondary" : "disabled"} />
    </div>
  }

  const hasElements = sortedFolder.length || sortedFiles?.length;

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
  }, [dataSource]);

  const { t } = useTranslation();

  const headerText = (value: string, className: string = "") => {
    return <Text view="primary" size="xs" lineHeight="m" className={className}>{value}</Text>
  }

  const [dragColumn, setDragColumn] = useState<{startPos: number, startWidth: number, index: number} | undefined>(undefined);
  const handleMouseDown = (ev: SyntheticEvent<HTMLDivElement, MouseEvent>, index: number) => {
    if (ev.target) {
      ev.currentTarget.classList.add('dragged');
      const parentWidth = ev.currentTarget.closest(".col-to-resize")?.clientWidth; // запоминаем ширину колонки
      const allColl = ev.currentTarget.closest(".col-to-resize")?.parentNode?.children;
      if (index > 1) {
        for(let i = 0; i < index - 1; i++ ) {
          const stylesheet = document.styleSheets[0]; // находим файл стилей (всё равно какой так как мы его не очищаем)
          const selector = `.bucket-objects-control-row > .col-to-resize:nth-child(${i + 1})`; // селектор по которому будем проверять есть ли правило и добовлять
          const newWidth = allColl?.[i].clientWidth;
          const style = `${selector} {width: ${newWidth}px; flex: 0 0 auto}`; // записываем новую ширину по сравнению положения курсора с стартовой кординатой
          const ruleIndex = Array.from(stylesheet.cssRules).findIndex((item) => item.cssText.indexOf(selector) !== -1); // находим индекс изменяемого правила
          if (ruleIndex !== -1) {
            stylesheet.deleteRule(ruleIndex); // удаляем старое правило прежде чем записать новое
            stylesheet.insertRule(style, ruleIndex);
          } else {
            stylesheet.insertRule(style, stylesheet.cssRules.length);
          }
        }
      }
      setDragColumn({startPos: ev.nativeEvent.screenX, startWidth: parentWidth ? parentWidth : 0, index: index}); // записываем стартовые параметры
    }
  }



  const handleMouseMove = (ev: SyntheticEvent<HTMLDivElement, MouseEvent>) => {
    if (dragColumn) {
      const stylesheet = document.styleSheets[0]; // находим файл стилей (всё равно какой так как мы его не очищаем)
      const selector = `.bucket-objects-control-row > .col-to-resize:nth-child(${dragColumn.index})`; // селектор по которому будем проверять есть ли правило и добовлять
      const newWidth = dragColumn.startWidth + (ev.nativeEvent.screenX - dragColumn.startPos);
      const style = `${selector} {width: ${newWidth}px; flex: 0 0 auto}`; // записываем новую ширину по сравнению положения курсора с стартовой кординатой
      const ruleIndex = Array.from(stylesheet.cssRules).findIndex((item) => item.cssText.indexOf(selector) !== -1); // находим индекс изменяемого правила
      if (ruleIndex !== -1) {
        stylesheet.deleteRule(ruleIndex); // удаляем старое правило прежде чем записать новое
        stylesheet.insertRule(style, ruleIndex);
      } else {
        stylesheet.insertRule(style, stylesheet.cssRules.length);
      }
    }
  }
  const handleMouseUp = (ev: SyntheticEvent<HTMLDivElement, MouseEvent>) => {
    ev.currentTarget.classList.remove('dragged');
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
            <UICheckbox checked={allSelected} onChange={(e) => handleSelectionAll(e.target.checked)} />
            <div className="sort-wrap" onClick={() => handleSortToggle("name")}>
              {sortBtn("name")}
              {headerText(t("headers.title"), "check-box-header-text")}
            </div>
            {draggableEdge(1)}
          </div>
          <div className="bucket-objects-control-row__col col-to-resize">
            <div className="sort-wrap" onClick={() => handleSortToggle("date")}>
              {sortBtn("date")}
              {headerText(t("headers.modified"))}
            </div>
            {draggableEdge(2)}
          </div>
          <div className="bucket-objects-control-row__col col-to-resize">
            <div className="sort-wrap" onClick={() => handleSortToggle("size")}>
              {sortBtn("size")}
              {headerText(t("headers.fileSize"))}
            </div>
            {showFileLocation &&
              draggableEdge(3)
            }
          </div>
          {showFileLocation && <div className="col-to-resize">
            <div className="sort-wrap" onClick={() => handleSortToggle("prefix")}>
              {sortBtn("prefix")}
              {headerText("Расположение")}
            </div>
          </div>}
        </div>
      </div>
      {hasElements ? (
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