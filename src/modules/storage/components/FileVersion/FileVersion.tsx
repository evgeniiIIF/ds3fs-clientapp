import React, { Dispatch, SetStateAction, useState } from "react";
import { IconDocFilled } from "@consta/icons/IconDocFilled";
import { useObservable } from "@share/hooks";
import { downloadService, objectsExplorerService, UplaodFileOptionsEnum } from "@storage/services";
import { BucketFileInfo, BucketFileVersionInfo } from "@storage/models";
import { getFileSizeDisplayFormat } from "@storage/helper/ui.helper";
import { UIButton, UILoader } from "@UIKit";
import { IconEye } from "@consta/icons/IconEye";
import { IconDownload } from "@consta/icons/IconDownload";
import { IconRevert } from "@consta/icons/IconRevert";
import { useTranslation } from "react-i18next";
import { ChangeFileVersion } from "@storage/components";
import "./FileVersion.scss";
import { StorageModalService } from "@storage/services/modals/storageModal.service";
import { DocViewerModel } from "@storage/models/docViewer.model";
import { useUserActions } from "@storage/hooks/useUserActions";
import { getFullDateTimeDisplayFormat, getPathNameByFilePrefix } from "@share/helpers";
import { FileViewModal } from "../../../../UIKit/UIModal/FileViewModal/FileViewModal";

interface FileVersionProps {
  selectedSingleFile: BucketFileInfo
}
export const FileVersion: React.FC<FileVersionProps> = ({ selectedSingleFile }) => {
  const { t } = useTranslation();

  const [changeVersionDialog, setChangeVersionDialog] = useState<{ index: number, id: string } | undefined>(undefined);
  const fileVersions = useObservable<BucketFileVersionInfo[] | undefined>(objectsExplorerService.fileVersions);
  const isLoadingVersion = useObservable<boolean>(objectsExplorerService.isLoadingVersion);
  const [showFileVersion, setShowFileVersion] = useState<string | undefined>(undefined);
  const userActions = useUserActions(getPathNameByFilePrefix(selectedSingleFile.prefix));
  const handleShowFile = (version: string) => {
    setShowFileVersion(version);
  };

  const handleCloseShowFile = () => {
    setShowFileVersion(undefined);
  };

  const handleShowVersions = (state: boolean) => {
    objectsExplorerService.handelShowFileVersion(state);
  };

  const handleDownloadClick = async (bucket: string, fileName: string, filePrefix: string, fileVersion: string) => {
    await downloadService.downloadFile(bucket, fileName, filePrefix, fileVersion);
  };

  const countVersionText = (num: number) => {
    let text = t("fileVersion.single_version");
    const lastNum = (num) % 10;

    if (lastNum) {
      if (lastNum === 1) {
        text = t("fileVersion.single_version");
      } else if (lastNum > 1 && lastNum < 5) {
        text = t("fileVersion.two-five_versions");
      } else {
        text = t("fileVersion.many_versions");
      }
    }

    return `${num} ${text}`;
  };

  const handleChangeVersion = (versions: number, versionId: string) => {
    setChangeVersionDialog({ index: versions, id: versionId });
  };

  const handleCloseChangeDialog = (isSuccessRevert: boolean) => {
    if (isSuccessRevert) {
      objectsExplorerService.selectSingleFile(selectedSingleFile.bucket, selectedSingleFile.prefix);
      objectsExplorerService.getFileVersions(selectedSingleFile);
    }

    setChangeVersionDialog(undefined);
  };

  const showSaveConflictDialog = async (handleSave: (option: UplaodFileOptionsEnum) => void) => {
    await StorageModalService.showSaveConflictDialog(handleSave);
  };

  const showDocFullscreenDialog = async (
    previewUrl: string,
    fileInfo: BucketFileInfo,
    mimeType: string,
    docViewerModel: DocViewerModel,
    content: string | undefined,
    setContent: Dispatch<SetStateAction<string | undefined>>
  ) => {
    await StorageModalService.showDocFullscreenDialog(
      previewUrl,
      fileInfo,
      mimeType,
      docViewerModel,
      content,
      setContent
    );
  };

  const showUnsavedChangesDialog = async (handleSave: (option: UplaodFileOptionsEnum) => Promise<void>): Promise<boolean> => {
    const { needCancel } = await StorageModalService.showUnsavedChangesDialog(handleSave);
    return needCancel;
  };

  return (
    <>
      {isLoadingVersion ? (
        <div className="file-version__loading">
          <UILoader />
        </div>
      ) : (
        <>
          {fileVersions && (
            <>
              <div className="file-version">
                <div className="file-version__header">
                  <div className="file-version__header__file" style={{ cursor: "pointer" }} onClick={() => handleShowVersions(false)}>
                    <div className="file-version__header__file__icon">
                      <IconDocFilled size="l"></IconDocFilled>
                    </div>
                    <div className="file-version__header__file__text">
                      <span className="file-version__header__file__text__title">{selectedSingleFile.name}</span>
                      <div className="file-version__header__file__text__info">
                        <span className="file-version__header__file__text__info__versions">{countVersionText(fileVersions.length)}</span>
                        <span className="file-version__header__file__text__info__size">{getFileSizeDisplayFormat(selectedSingleFile.size)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="file-version__header__filter"></div>
                </div>
                <div className="file-version__list">
                  {fileVersions && fileVersions.map((item, i) => (
                    <div key={i} className="file-version__list__item">
                      <div className="file-version__list__item__icon">
                        <div className="file-version__list__item__icon__line"></div>
                        <IconDocFilled size="l"></IconDocFilled>
                      </div>
                      <div className="file-version__list__item__column column-first">
                        <span className="file-version__list__item__column__title">
                          {`${t("fileVersion.version")} ${fileVersions.length - i}`}
                          {selectedSingleFile.fileVersionId === item.id && (
                            <span className="file-version__list__item__column__title__mark">{t("fileVersion.current_version")}</span>
                          )}
                        </span>
                        <span className="file-version__list__item__column__user">{item.userName ? item.userName : "-"}</span>
                      </div>
                      <div className="file-version__list__item__column">
                        <span className="file-version__list__item__column__name">{t("fileVersion.size")}</span>
                        <span className="file-version__list__item__column__value">{getFileSizeDisplayFormat(item.size)}</span>
                      </div>
                      <div className="file-version__list__item__column">
                        <span className="file-version__list__item__column__name">{t("fileVersion.date_modified")}</span>
                        <span className="file-version__list__item__column__value">{getFullDateTimeDisplayFormat(item.lastModifiedDate)}</span>
                      </div>
                      <div className="file-version__list__item__toolbar">
                        <UIButton
                          label={t("fileVersion.view")}
                          iconLeft={IconEye}
                          onClick={() => handleShowFile(item.id)}
                          customVariant="green"
                          view="primary"
                        />
                        <UIButton
                          label={t("fileVersion.download")}
                          iconLeft={IconDownload}
                          onClick={() => handleDownloadClick(selectedSingleFile.bucket, selectedSingleFile.name, selectedSingleFile.prefix, item.id)}
                          disabled={!userActions.download}
                          view="ghost"
                          customVariant="gray"
                        />
                        <UIButton
                          label={t("fileVersion.make_main")}
                          iconLeft={IconRevert}
                          disabled={selectedSingleFile.fileVersionId === item.id}
                          onClick={() => handleChangeVersion(fileVersions.length - i, item.id)}
                          view="ghost"
                          customVariant="gray"
                          className="mod-not-compact"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <FileViewModal
                onClose={handleCloseShowFile}
                file={selectedSingleFile}
                version={showFileVersion}
                showDocFullscreenDialog={showDocFullscreenDialog}
                showSaveConflictDialog={showSaveConflictDialog}
                showUnsavedChangesDialog={showUnsavedChangesDialog}
              />
              <ChangeFileVersion
                onClose={handleCloseChangeDialog}
                file={selectedSingleFile}
                currentVersionIndex={fileVersions.length - fileVersions.findIndex(fv => fv.id === selectedSingleFile.fileVersionId)}
                changeVersion={changeVersionDialog}
              />
            </>
          )}
        </>
      )}
    </>
  );
};
