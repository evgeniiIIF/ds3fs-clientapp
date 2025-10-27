import { useParams } from "react-router";
import { Dispatch, SetStateAction, useCallback, useEffect, useState } from "react";
import { downloadService, storageService, UplaodFileOptionsEnum } from "@storage/services";
import { BucketFileInfo } from "@storage/models";
import { FileErrorViewer, FileViewer, UIButton, UILoader, UIText } from "@UIKit";
import { PreviewProviderFactory } from "@storage/providers/PreviewProviderFactory";
import "./FilePage.scss";
import { SettingsMenu, LanguageSelect } from "@storage/components";
import { HeaderLogo } from "@storage/components/Layout/HeaderLogo";
import { t } from "i18next";
import { IconDownload } from "@consta/icons/IconDownload";
import { useObservable } from "@share/hooks";
import { ObjectType } from "@share/policy/model";
import { globalService } from "@share/services/globalService";
import { DeviceSize } from "@storage/states/model";
import { StorageModalService } from "@storage/services/modals/storageModal.service";
import { DocViewerModel } from "@storage/models/docViewer.model";
import { useUserActions } from "@storage/hooks/useUserActions";
import { ResponseResultType } from "@core/api";
import { authService } from "../../auth/auth.service";

export const FilePage = () => {
  const location = useParams();

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<number | null>(null);
  const [file, setFile] = useState<BucketFileInfo | undefined>(undefined);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const deviceSize = useObservable(globalService.deviceSize);
  const userActions = useUserActions(file?.prefix ?? "");
  const [hasViewPermission, setHasViewPermission] = useState<boolean>(false);

  const handleGetPreviewUrl = useCallback(async () => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const provider = PreviewProviderFactory.getProvider(file.contentType, file.extension);

    if (provider) {
      setLoading(true);
      const previewRes = await provider.getPreviewUrl(file);

      if (previewRes.status === 200) {
        setPreviewUrl(previewRes.url);
      } else {
        setError(previewRes.status);
      }

      setLoading(false);
    }
  }, [file]);

  const getFile = useCallback(async () => {
    setLoading(true);

    const bucketId = location["bucketId"];
    const filePath = location["*"];

    if (!bucketId || !filePath) return undefined;

    const res = await storageService.getFileInfo(bucketId, filePath);

    setHasViewPermission(res.resultType !== ResponseResultType.Forbidden);

    if (res.data) {
      setFile(res.data);
      authService.addObjectPolicy(res.data.policy, ObjectType.File);
    }
    setLoading(false);
  }, [location]);

  const handleDownloadClick = async () => {
    if (!file) return;
    await downloadService.downloadFile(file.bucket, file.name, file.prefix);
  };

  useEffect(() => {
    getFile();
  }, [getFile]);

  useEffect(() => {
    handleGetPreviewUrl();
  }, [handleGetPreviewUrl]);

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

  const showSaveConflictDialog = async (handleSave: (option: UplaodFileOptionsEnum) => Promise<void>) => {
    await StorageModalService.showSaveConflictDialog(handleSave);
  };

  const showUnsavedChangesDialog = async (handleSave: (option: UplaodFileOptionsEnum) => Promise<void>): Promise<boolean> => {
    const { needCancel } = await StorageModalService.showUnsavedChangesDialog(handleSave);
    return needCancel;
  };

  return (
    <div className="filepage">
      <header className="filepage__header">
        <div className="filepage__header-logo">
          <HeaderLogo />
        </div>
        {file && <UIButton
          label={t("buttons.download")}
          iconLeft={IconDownload}
          customVariant="green"
          disabled={!userActions?.download}
          onClick={handleDownloadClick}
          onlyIcon={deviceSize === DeviceSize.SM}
        />}
        <LanguageSelect />
        <SettingsMenu />
      </header>
      <div className={`filepage__container ${(loading || !file) && "loading"}`}>
        {error
          ? <FileErrorViewer errorCode={error} />
          : loading
            ? <UILoader />
            : file ?
              <>
                <div className="filepage__viewer">
                  <FileViewer
                    fileInfo={file}
                    previewUrl={previewUrl}
                    showDocFullscreenDialog={showDocFullscreenDialog}
                    showSaveConflictDialog={showSaveConflictDialog}
                    showUnsavedChangesDialog={showUnsavedChangesDialog}
                  />
                </div>
                <UIText view="secondary" size="l" lineHeight="m" align="center">{file.name}</UIText>
              </>
              :
              <UIText view="secondary" size="l" lineHeight="m" align="center">{hasViewPermission ? t("texts.fileNotFound") : t("texts.viewFileNotAllowed")}</UIText>
        }
      </div>
    </div>
  );
};