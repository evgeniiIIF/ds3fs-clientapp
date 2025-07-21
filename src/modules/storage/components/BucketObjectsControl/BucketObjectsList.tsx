import { FC, SyntheticEvent, useState } from "react";
import { Text } from "@consta/uikit/Text";
import { SortDirection } from "@storage/helper/comparison.helper";
import { addAllSelected, changeSort, clearSelected } from "@storage/slices/bucketObjects/bucketObjects-action";
import { BucketFile, BucketFolder, getCurrentObject, getIsAllSelected, OrderBy } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { UICheckbox, UILoader } from "@UIKit";
import { IconSelectOpen } from "@consta/icons/IconSelectOpen";
import { IconSelect } from "@consta/icons/IconSelect";
import { useTranslation } from "react-i18next";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { FileListItem } from "./FileListItem/FileListItem";
import { FolderListItem } from "./FolderListItem/FolderListItem";
import "./BucketObjectsList.scss";

export interface IBucketObjectsListProps {
  singleSelectedFile: string;
  onSelectSingleFile(fileFullName: string): void;
  emptyFolderCaption: string;
  showFileLocation: boolean;
}

type FileColumnType = "name" | "date" | "size" | "prefix";

export const BucketObjectsList: FC<IBucketObjectsListProps> = ({
  singleSelectedFile,
  onSelectSingleFile,
  emptyFolderCaption,
}) => {
  const dispatch = useAppDispatch();
  const currentObject: BucketFolder | undefined = useAppSelector(getCurrentObject);

  const isAllSelected = useAppSelector(state => getIsAllSelected(state, currentObject ? [...currentObject.folders, ...currentObject.files] : []));
  const { order, orderBy, search } = useAppSelector(state => state.bucketObjects);

  const { t } = useTranslation();
  const [dragColumn, setDragColumn] = useState<{ startPos: number, startWidth: number, index: number } | undefined>(undefined);

  const handleFileClick = async (file: BucketFile) => {
    onSelectSingleFile(file?.prefix);
  };

  const handleSortToggle = (column: OrderBy) => {
    if (orderBy === column) {
      if (order === SortDirection.Asc) {
        dispatch(changeSort({ order: SortDirection.Desc }));
      } else {
        dispatch(changeSort({ order: SortDirection.Asc }));
      }
    } else {
      dispatch(changeSort({ orderBy: column, order: SortDirection.Asc }));
    }
  };

  const columnSortButton = (column: FileColumnType) => {
    const isActiveSortColumn = orderBy === column;
    const isAsc = isActiveSortColumn && order === SortDirection.Asc;
    const isDesc = isActiveSortColumn && order === SortDirection.Desc;

    return <div className="sort-btn">
      <IconSelectOpen size="xs" view={isAsc ? "secondary" : "disabled"} />
      <IconSelect size="xs" view={isDesc ? "secondary" : "disabled"} />
    </div>;
  };

  const handleSelectionAll = () => {
    if (!currentObject) return;

    if (!isAllSelected) {
      dispatch(addAllSelected([
        ...currentObject.files,
        ...currentObject.folders,
      ]));
    } else {
      dispatch(clearSelected());
    }
  };

  const headerText = (value: string, className: string = "") => {
    return <Text view="primary" size="xs" lineHeight="m" className={className}>{value}</Text>;
  };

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

      const parentContainer = ev.currentTarget.closest(".bucket-control") as HTMLElement;
      parentContainer.style.pointerEvents = "none";
      ev.currentTarget.style.pointerEvents = "auto";
      console.log(ev.currentTarget);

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
    const parentContainer = ev.currentTarget.closest(".bucket-control") as HTMLElement;
    parentContainer.style.pointerEvents = "auto";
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
            {!search.isSearch &&
              <UICheckbox checked={isAllSelected} onChange={handleSelectionAll} />
            }
            <div className="sort-wrap" onClick={() => handleSortToggle(OrderBy.name)}>
              {columnSortButton("name")}
              {headerText(t("headers.title"), "check-box-header-text")}
            </div>
            {draggableEdge(1)}
          </div>
          <div className="bucket-objects-control-row__col col-to-resize">
            <div className="sort-wrap" onClick={() => handleSortToggle(OrderBy.date)}>
              {columnSortButton("date")}
              {headerText(t("headers.modified"))}
            </div>
            {draggableEdge(2)}
          </div>
          <div className="bucket-objects-control-row__col col-to-resize">
            <div className="sort-wrap" onClick={() => handleSortToggle(OrderBy.size)}>
              {columnSortButton("size")}
              {headerText(t("headers.fileSize"))}
            </div>
            {search.isSearch &&
              draggableEdge(3)
            }
          </div>
          {search.isSearch && <div className="col-to-resize">
            <div className="sort-wrap" onClick={() => handleSortToggle(OrderBy.prefix)}>
              {columnSortButton("prefix")}
              {headerText("Расположение")}
            </div>
          </div>}
        </div>
      </div>
      {!currentObject
        ? (
          <div className="objects-not-found">
            <Text view="primary">{t("texts.folderNotFound")}</Text>
          </div>
        ) : (currentObject.folders.length || currentObject.files.length) ? (
          <ul className="bucket-objects-control__items js-scroll-container">
            {currentObject.folders.map((folder, i) => {
              return (
                <li className="bucket-objects-control__item" key={folder.prefix + i}>
                  <FolderListItem
                    folder={folder}
                    showFileLocation={search.isSearch}
                    withSelection={!search.isSearch}
                  />
                </li>
              );
            })}
            {currentObject.files.map((file) => {
              return (
                <li className="bucket-objects-control__item" key={file.prefix}>
                  <FileListItem
                    file={file}
                    showFileLocation={search.isSearch}
                    onClick={() => handleFileClick(file)}
                    isSingleSelectedFile={singleSelectedFile === file.prefix}
                    showSelectBox={!search.isSearch}
                  />
                </li>
              );
            })}
          </ul>
        ) : (!currentObject.isLoading && count === 0 && (
          <div className="objects-not-found">
            <Text view="primary">{emptyFolderCaption}</Text>
          </div>
        ))}
      {currentObject?.isLoading && <div className="bucket-objects-control__loader">
        <UILoader />
      </div>}
    </div>
  );
};
