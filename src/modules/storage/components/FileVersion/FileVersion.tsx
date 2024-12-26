import React from "react";
import "./FileVersion.scss";
import { IconDocFilled } from "@consta/icons/IconDocFilled";
import { useObservable } from "@share/hooks";
import { fileVersionService } from "@modules/services";
import { BucketFileInfo } from "@modules/models";
import { getDateDisplayFormat } from "@modules/helper";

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
                  <span className="file-version__header__file__text__info__size">{selectedFileVersion.size}</span>
                </div>
              </div>
            </div>
            <div className="file-version__header__filter"></div>
          </div>
          <div className="file-version__list">
            {/*{selectedFileVersion.versions.map((item, i) => (*/}
            {/*  <div key={i} className="file-version__list__item">*/}
            {/*    <div className="file-version__list__item__icon">*/}
            {/*      <div className="file-version__list__item__icon__line"></div>*/}
            {/*      <IconDocFilled size="l"></IconDocFilled>*/}
            {/*    </div>*/}
            {/*    <div className="file-version__list__item__column">*/}
            {/*      <span className="file-version__list__item__column__title">{item}</span>*/}
            {/*      <span className="file-version__list__item__column__user">{selectedFileVersion.userName}</span>*/}
            {/*    </div>*/}
            {/*    <div className="file-version__list__item__column">*/}
            {/*      <span className="file-version__list__item__column__name">Размер</span>*/}
            {/*      <span className="file-version__list__item__column__value">{selectedFileVersion.size}</span>*/}
            {/*    </div>*/}
            {/*    <div className="file-version__list__item__column">*/}
            {/*      <span className="file-version__list__item__column__name">Предприятие 2</span>*/}
            {/*      <span className="file-version__list__item__column__value">{getDateDisplayFormat(selectedFileVersion.createDate)}</span>*/}
            {/*    </div>*/}
            {/*    <div className="file-version__list__item__toolbar">*/}
            {/*      <button>*/}
            {/*        <span>Просмотреть</span>*/}
            {/*      </button>*/}
            {/*      <button>*/}
            {/*        <span>Скачать</span>*/}
            {/*      </button>*/}
            {/*      <button>*/}
            {/*        <span>Сделать основной</span>*/}
            {/*      </button>*/}
            {/*    </div>*/}
            {/*  </div>*/}
            {/*))}*/}
          </div>
        </div>
        :
        <></>
      }
    </>
  );
};
