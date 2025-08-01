import { ChipsItem } from "@consta/uikit/Chips";
import { useTranslation } from "react-i18next";
import { fileSizeTypeNames } from "@storage/services/search.service";
import { FC } from "react";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { getHasFilter } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { fileSizeTypeDefault } from "@storage/slices/bucketObjects/bucketObjects-types";
import { ISearchParams } from "@storage/slices/bucketObjects/bucketObjects-types";
import { searchBucketObjects, updateSearchParams } from "@storage/slices/bucketObjects/bucketObjects-action";
import { storageService } from "@storage/services";
import { ReactComponent as IconFile } from "../../../../../../assets/images/file.svg";
import { ReactComponent as IconBoxsize } from "../../../../../../assets/images/boxsize.svg";
import { ReactComponent as IconTag } from "../../../../../../assets/images/tag.svg";
import { ReactComponent as IconClose } from "../../../../../../assets/images/close.svg";
import { ReactComponent as IconCalendar } from "../../../../../../assets/images/calendar.svg";
import "./CurrentFilters.scss";

export const CurrentFilters: FC = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { search, bucketId } = useAppSelector(state => state.bucketObjects);
  const hasFilter = useAppSelector(getHasFilter);

  const {
    extensionFiles,
    tagNames,
    fileSizeStart,
    fileSizeEnd,
    fileSizeType = fileSizeTypeDefault,
    createdDateStart,
    createdDateEnd
  } = search.params;

  const getSearch = <K extends keyof ISearchParams>(param: { [key: string]: ISearchParams[K] }) => {
    if (!bucketId) return;

    dispatch(searchBucketObjects({
      bucketName: bucketId,
      search: { ...search.params, ...param },
      storageService
    }));
  };

  const handleDeleteDateStart = () => {
    dispatch(updateSearchParams({ createdDateStart: undefined }));
    getSearch({ createdDateStart: undefined });
  };

  const handleDeleteDateEnd = () => {
    dispatch(updateSearchParams({ createdDateEnd: undefined }));
    getSearch({ createdDateEnd: undefined });
  };

  const handleDeleteFileSizeStart = () => {
    dispatch(updateSearchParams({ fileSizeStart: undefined }));
    getSearch({ fileSizeStart: undefined });
  };

  const handleDeleteFileSizeEnd = () => {
    dispatch(updateSearchParams({ fileSizeEnd: undefined }));
    getSearch({ fileSizeEnd: undefined });
  };

  const handleDeleteExtensionChip = (value: string) => {
    const result = (extensionFiles ?? []).filter(item => item !== value);
    const param = { extensionFiles: result.length ? result : undefined };
    dispatch(updateSearchParams(param));
    getSearch(param);
  };

  const handleDeleteTagsChip = (value: string) => {
    const result = (tagNames ?? []).filter(item => item !== value);
    const param = { tagNames: result.length ? result : undefined };
    dispatch(updateSearchParams(param));
    getSearch(param);
  };

  return (
    <>
      {hasFilter && (
        <div className="current-filters">
          <div className="current-filters__container">
            {(createdDateStart || createdDateEnd) && (
              <div className="current-filters__group">
                <IconCalendar />
                {createdDateStart && (
                  <ChipsItem
                    key={"createdDateStart"}
                    className="current-filters__date"
                    label={`${t("search.fromValue")} ${createdDateStart?.toLocaleDateString()}`}
                    iconRight={IconClose}
                    onRightIconClick={handleDeleteDateStart}
                    size="xs"
                  />
                )}
                {createdDateEnd && (
                  <ChipsItem
                    key={"createdDateEnd"}
                    className="current-filters__date"
                    label={`${t("search.beforeValue")} ${createdDateEnd?.toLocaleDateString()}`}
                    iconRight={IconClose}
                    onRightIconClick={handleDeleteDateEnd}
                    size="xs"
                  />
                )}
              </div>
            )}
            {(fileSizeStart || fileSizeEnd) && (
              <div className="current-filters__group">
                <IconBoxsize />
                {!!fileSizeStart && (
                  <ChipsItem
                    key={"fileSizeStart"}
                    className="current-filters__file-size"
                    label={`${t("search.fromValue")} ${fileSizeStart} ${t(fileSizeTypeNames[fileSizeType])}`}
                    iconRight={IconClose}
                    onRightIconClick={handleDeleteFileSizeStart}
                    size="xs"
                  />
                )}
                {!!fileSizeEnd && (
                  <ChipsItem
                    key={"fileSizeEnd"}
                    className="current-filters__file-size"
                    label={`${t("search.beforeValue")} ${fileSizeEnd} ${t(fileSizeTypeNames[fileSizeType])}`}
                    iconRight={IconClose}
                    onRightIconClick={handleDeleteFileSizeEnd}
                    size="xs"
                  />
                )}
              </div>
            )}
            {extensionFiles && (
              <div className="current-filters__group">
                <IconFile />
                {extensionFiles.map(item => {
                  return (
                    <ChipsItem
                      key={`extension${item}`}
                      className="current-filters__extension"
                      label={item}
                      iconRight={IconClose}
                      onRightIconClick={() => handleDeleteExtensionChip(item)}
                      size="xs"
                    />
                  );
                })}
              </div>
            )}
            {tagNames && (
              <div className="current-filters__group">
                <IconTag />
                {tagNames.map(item => {
                  return (
                    <ChipsItem
                      key={`tagNames${item}`}
                      className="current-filters__tags"
                      label={item}
                      iconRight={IconClose}
                      onRightIconClick={() => handleDeleteTagsChip(item)}
                      size="xs"
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
