import { IconClose } from "@consta/icons/IconClose";
import { FileActionsControl } from "@storage/components";
import {
  getDateDisplayFormat,
  getFileSizeDisplayFormat,
  getValueOrDashDisplayFormat,
} from "@storage/helper";
import { BucketFileInfo } from "@storage/models";
import {
  primaryTextProps,
  secondaryH3TextProps,
  secondaryTextProps,
  smallTextProps,
} from "@share/textProps";
import { UIText } from "@UIKit";
import { Dispatch, FC, SetStateAction } from "react";
import { useTranslation } from "react-i18next";
import "./FileInfoControl.scss";

export interface IFileInfoControlProps {
  fileInfo: BucketFileInfo;
  onClose(): void;
  viewMode: boolean;
  setViewMode: Dispatch<SetStateAction<boolean>>;
  openEditTagsDialog(): void;
  onFileDelete(): void;
  onRefresh(): void;
}

export const FileInfoControl: FC<IFileInfoControlProps> = ({
  fileInfo,
  onClose,
  viewMode,
  setViewMode,
  onFileDelete,
  onRefresh,
  openEditTagsDialog,
}) => {
  const enableViewMode = async () => {
    setViewMode(true);
  };

  const handleClose = () => {
    onClose();
  };

  const contentType = fileInfo.metadata["Content-Type"];
  const tags = fileInfo.tags;
  const tagsKeys = Object.keys(tags);

  const { t } = useTranslation();

  return (
    <div className="file-info-control">
      <div className="file-info-control__title" onClick={onRefresh}>
        <UIText {...secondaryH3TextProps}>{fileInfo.name}</UIText>
      </div>
      <div className="file-info-control__actions">
        <FileActionsControl
          fileInfo={fileInfo}
          onFileDelete={onFileDelete}
          enableViewMode={enableViewMode}
          viewMode={viewMode}
          openEditTagsDialog={openEditTagsDialog}
        ></FileActionsControl>
      </div>
      <ul className="file-info-control__info">
        <li className="file-info-control__item">
          <div className="file-info-control__item-name">
            <UIText {...smallTextProps}>{t("headers.format")}</UIText>
          </div>
          <div className="file-info-control__item-value" title={contentType}>
            <UIText {...secondaryTextProps}>{contentType}</UIText>
          </div>
        </li>
        <li className="file-info-control__item">
          <div className="file-info-control__item-name">
            <UIText {...smallTextProps}>{t("headers.size")}</UIText>
          </div>
          <div className="file-info-control__item-value">
            <UIText {...secondaryTextProps}>
              {getFileSizeDisplayFormat(fileInfo.size)}
              {fileInfo.size >= 1024 && ` (${fileInfo.size} ${t('search.B')})`}
            </UIText>
          </div>
        </li>
        <li className="file-info-control__item">
          <div className="file-info-control__item-name">
            <UIText {...smallTextProps}>{t("headers.uploadedBy")}</UIText>
          </div>
          <div className="file-info-control__item-value">
            <UIText {...secondaryTextProps}>
              {getValueOrDashDisplayFormat(fileInfo.userName)}
            </UIText>
          </div>
        </li>
        <li className="file-info-control__item">
          <div className="file-info-control__item-name">
            <UIText {...smallTextProps}>{t("headers.dateModified")}</UIText>
          </div>
          <div
            className="file-info-control__item-value"
            style={{ textTransform: "none" }}
          >
            <UIText {...secondaryTextProps}>
              {getDateDisplayFormat(fileInfo.lastModifiedDate)}
            </UIText>
          </div>
        </li>
        <li className="file-info-control__item">
          <div className="file-info-control__item-name">
            <UIText {...smallTextProps}>{t("headers.uploadDate")}</UIText>
          </div>
          <div
            className="file-info-control__item-value"
            style={{ textTransform: "none" }}
          >
            <UIText {...secondaryTextProps}>
              {getDateDisplayFormat(fileInfo.createDate)}
            </UIText>
          </div>
        </li>
        {!!tags && tagsKeys.length > 0 && (
          <li className="file-info-control__item">
            <div className="file-info-control__item-name">
              <UIText {...primaryTextProps}>{t("headers.tags")}</UIText>
            </div>
            <div className="file-info-control__tag-list">
              {tagsKeys.map((t) => (
                <div key={t} className="file-info-control__tag-list__tag">
                  {t}
                </div>
              ))}
            </div>
          </li>
        )}
      </ul>
      <button className="file-info-control__close" onClick={handleClose}>
        <IconClose view="primary" size="s" />
      </button>
    </div>
  );
};
