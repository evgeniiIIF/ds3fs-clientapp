import { IconClose } from "@consta/icons/IconClose";
import { FileActionsControl } from "@modules/components";
import {
  getDateDisplayFormat,
  getFileSizeDisplayFormat,
  getValueOrDashDisplayFormat,
} from "@modules/helper";
import { BucketFileInfo } from "@modules/models";
import {
  secondaryH3TextProps,
  secondaryTextProps,
  smallTextProps,
} from "@share/textProps";
import { UIText } from "@UIKit";
import { Dispatch, FC, SetStateAction } from "react";
import "./FileInfoControl.scss";
import { useTranslation } from "react-i18next";

export interface IFileInfoControlProps {
  fileInfo: BucketFileInfo;
  onClose(): void;
  viewMode: boolean;
  setViewMode: Dispatch<SetStateAction<boolean>>;
  setIsOpenDeleteModal: Dispatch<SetStateAction<boolean>>;
}

export const FileInfoControl: FC<IFileInfoControlProps> = ({
  fileInfo,
  onClose,
  viewMode,
  setViewMode,
  setIsOpenDeleteModal,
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
      <div className="file-info-control__title">
        <UIText {...secondaryH3TextProps}>{fileInfo.name}</UIText>
      </div>
      <div className="file-info-control__actions">
        <FileActionsControl
          fileInfo={fileInfo}
          setIsOpenDeleteModal={setIsOpenDeleteModal}
          enableViewMode={enableViewMode}
          viewMode={viewMode}
        ></FileActionsControl>
      </div>
      <ul className="file-info-control__info">
        <li className="file-info-control__item">
          <div className="file-info-control__item-name">
            <UIText {...smallTextProps}>{t("headers.format")}</UIText>
          </div>
          <div
            className="file-info-control__item-value value-capitalize"
            title={contentType}
          >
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
            <div className="file-info-control__item-name">Теги</div>
            {tagsKeys.map((t) => (
              <div key={t} className="mi-side-bar__group__row__value value-tag">
                {t}: {tags[t]}
              </div>
            ))}
          </li>
        )}
      </ul>
      <button className="file-info-control__close" onClick={handleClose}>
        <IconClose view="primary" size="s" />
      </button>
    </div>
  );
};
