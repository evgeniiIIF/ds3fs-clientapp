import React from "react";
import "./FileVersion.scss";
import { IconDocFilled } from "@consta/icons/IconDocFilled";
import { useObservable } from "@share/hooks";
import { fileVersionService } from "@modules/services";
import { BucketFileInfo } from "@modules/models";
import { getDateDisplayFormat, getFileSizeDisplayFormat } from "@modules/helper";
import { UIButton } from "@UIKit";
import { IconEye } from "@consta/icons/IconEye";
import { IconDownload } from "@consta/icons/IconDownload";
import { IconRevert } from "@consta/icons/IconRevert";

type Props = {
};
export const FileVersion: React.FC<Props> = (Props) => {
  const selectedFileVersion = useObservable<any | undefined>(
    fileVersionService.selectedFileVersion
  );
  const showFileVersion = useObservable<boolean>(
    fileVersionService.showFileVersion
  );
  const isLoadingVersion = useObservable<boolean>(
    fileVersionService.isLoadingVersion
  );

  return (
    <>
      {selectedFileVersion ?
        <div className="file-version">
          <div>test show: {showFileVersion} loading: {isLoadingVersion}</div>
          <div className="file-version__header">
            <div className="file-version__header__file">
              <div className="file-version__header__file__icon">
                <IconDocFilled size="l"></IconDocFilled>
              </div>
              <div className="file-version__header__file__text">
                <span className="file-version__header__file__text__title">{selectedFileVersion.name}</span>
                <div className="file-version__header__file__text__info">
                  <span className="file-version__header__file__text__info__versions">{selectedFileVersion.versionId}</span>
                  <span className="file-version__header__file__text__info__size">{getFileSizeDisplayFormat(selectedFileVersion.size)}</span>
                </div>
              </div>
            </div>
            <div className="file-version__header__filter"></div>
          </div>
          <div className="file-version__list">
            <div className="file-version__list__item">
              <div className="file-version__list__item__icon">
                <div className="file-version__list__item__icon__line"></div>
                <IconDocFilled size="l"></IconDocFilled>
              </div>
              <div className="file-version__list__item__column">
                <span className="file-version__list__item__column__title">{selectedFileVersion.versionId}</span>
                <span className="file-version__list__item__column__user">{selectedFileVersion.userName}</span>
              </div>
              <div className="file-version__list__item__column">
                <span className="file-version__list__item__column__name">Размер</span>
                <span className="file-version__list__item__column__value">{getFileSizeDisplayFormat(selectedFileVersion.size)}</span>
              </div>
              <div className="file-version__list__item__column">
                <span className="file-version__list__item__column__name">Дата изменения</span>
                <span className="file-version__list__item__column__value">{getDateDisplayFormat(selectedFileVersion.createDate)}</span>
              </div>
              <div className="file-version__list__item__toolbar">
                <UIButton
                  label="Просмотреть"
                  iconLeft={IconEye}
                  onClick={() => console.log('')}
                  customVariant="green"
                  view="primary"
                />
                <UIButton
                  label="Скачать"
                  iconLeft={IconDownload}
                  onClick={() => console.log('')}
                  view="ghost"
                  customVariant="gray"
                />
                <UIButton
                  label="Сделать основной"
                  iconLeft={IconRevert}
                  onClick={() => console.log('')}
                  view="ghost"
                  customVariant="gray"
                />
              </div>
            </div>
          </div>
        </div>
        :
        <></>
      }
    </>
  );
};
