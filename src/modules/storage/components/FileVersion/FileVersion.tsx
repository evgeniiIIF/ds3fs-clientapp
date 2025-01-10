import React from "react";
import "./FileVersion.scss";
import { IconDocFilled } from "@consta/icons/IconDocFilled";
import { useObservable } from "@share/hooks";
import { fileVersionService, storageService } from "@modules/services";
import { BucketFileInfo } from "@modules/models";
import { getDateDisplayFormat, getFileSizeDisplayFormat } from "@modules/helper";
import { UIButton, UILoader } from "@UIKit";
import { IconEye } from "@consta/icons/IconEye";
import { IconDownload } from "@consta/icons/IconDownload";
import { IconRevert } from "@consta/icons/IconRevert";
import { useTranslation } from "react-i18next";

export const FileVersion: React.FC = () => {
  const selectedFileVersion = useObservable<BucketFileInfo | undefined>(
    fileVersionService.selectedFileVersion
  );
  const currentFileVersion = useObservable<BucketFileInfo[] | undefined>(
    fileVersionService.currentFileVersion
  );
  const isLoadingVersion = useObservable<boolean>(
    fileVersionService.isLoadingVersion
  );
  const handleShowVersions = (state: boolean) => {
    fileVersionService.handelShowFileVersion(state)
  }
  const handleDownloadClick = async (bucket: string, fileName: string, fileVersion: string) => {
    const response = await storageService.downloadFile(
      bucket,
      fileName,
      fileVersion
    );
    const blob = await response.blob();
    if (blob) {
      const fileURL = window.URL.createObjectURL(blob);
      const alink = document.createElement('a');
      alink.href = fileURL;
      alink.download = fileName
      alink.click();
    }
  };
  const { t } = useTranslation();
  const countVersionText = (num: number) => {
    let text = t('fileVersion.single_version');
    const lastNum = (num) % 10;
    if (lastNum) {
      if (lastNum === 1) {
        text = t('fileVersion.single_version');
      } else if (lastNum > 1 && lastNum < 5) {
        text = t('fileVersion.two-five_versions');
      } else {
        text = t('fileVersion.many_versions');
      }
    }
    return num + ' ' + text;
  }

  return (
    <>
      {isLoadingVersion ?
        <div className="file-version__loading">
          <UILoader />
        </div> :
        <>
          {selectedFileVersion && currentFileVersion ?
            <div className="file-version">
              <div className="file-version__header">
                <div className="file-version__header__file" style={{cursor: 'pointer'}} onClick={() => handleShowVersions(false)}>
                  <div className="file-version__header__file__icon">
                    <IconDocFilled size="l"></IconDocFilled>
                  </div>
                  <div className="file-version__header__file__text">
                    <span className="file-version__header__file__text__title">{selectedFileVersion.name}</span>
                    <div className="file-version__header__file__text__info">
                      <span className="file-version__header__file__text__info__versions">{countVersionText(selectedFileVersion.versions.length)}</span>
                      <span className="file-version__header__file__text__info__size">{getFileSizeDisplayFormat(selectedFileVersion.size)}</span>
                    </div>
                  </div>
                </div>
                <div className="file-version__header__filter"></div>
              </div>
              <div className="file-version__list">
                {currentFileVersion && currentFileVersion.map((item, i) => (
                  <div key={i} className="file-version__list__item">
                    <div className="file-version__list__item__icon">
                      <div className="file-version__list__item__icon__line"></div>
                      <IconDocFilled size="l"></IconDocFilled>
                    </div>
                    <div className="file-version__list__item__column">
                  <span className="file-version__list__item__column__title">
                    Версия {currentFileVersion.length - i}
                    {selectedFileVersion.versionId === item.versionId ? <span className="file-version__list__item__column__title__mark">{t('fileVersion.current_version')}</span> : ''}
                  </span>
                      {/*ToDo сейчас в item.userName пусто*/}
                      <span className="file-version__list__item__column__user">{item.userName ? item.userName : '-'}</span>
                    </div>
                    <div className="file-version__list__item__column">
                      <span className="file-version__list__item__column__name">{t('fileVersion.size')}</span>
                      <span className="file-version__list__item__column__value">{getFileSizeDisplayFormat(item.size)}</span>
                    </div>
                    <div className="file-version__list__item__column">
                      <span className="file-version__list__item__column__name">{t('fileVersion.date_modified')}</span>
                      <span className="file-version__list__item__column__value">{getDateDisplayFormat(item.lastModifiedDate)}</span>
                    </div>
                    <div className="file-version__list__item__toolbar">
                      <UIButton
                        label={t('fileVersion.view')}
                        iconLeft={IconEye}
                        onClick={() => console.log('')}
                        customVariant="green"
                        view="primary"
                      />
                      <UIButton
                        label={t('fileVersion.download')}
                        iconLeft={IconDownload}
                        onClick={() => handleDownloadClick(selectedFileVersion.bucket, selectedFileVersion.fullName, item.versionId)}
                        view="ghost"
                        customVariant="gray"
                      />
                      <UIButton
                        label={t('fileVersion.make_main')}
                        iconLeft={IconRevert}
                        onClick={() => console.log('')}
                        view="ghost"
                        customVariant="gray"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            :
            <></>
          }
        </>}

    </>
  );
};
