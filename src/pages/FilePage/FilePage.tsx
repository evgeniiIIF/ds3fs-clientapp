import { useParams } from "react-router";
import { useCallback, useEffect, useState } from "react";
import { downloadService, storageService } from "@storage/services";
import { BucketFileInfo } from "@storage/models";
import { FileViewer, UIButton, UILoader, UIText } from "@UIKit";
import { PreviewProviderFactory } from "@storage/providers/PreviewProviderFactory";
import "./FilePage.scss";
import { SettingsMenu, LanguageSelect } from "@storage/components";
import { HeaderLogo } from "@storage/components/Layout/HeaderLogo";
import { t } from "i18next";
import { IconDownload } from "@consta/icons/IconDownload";
import { useObservable } from "@share/hooks";
import { globalService } from "@storage/services/globalService";
import { DeviceSize } from "@storage/states/model";

export const FilePage = () => {
  const location = useParams();

  const [loading, setLoading] = useState<boolean>(true);
  const [file, setFile] = useState<BucketFileInfo | undefined>(undefined);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const deviceSize = useObservable(globalService.deviceSize);

  const handleGetPreviewUrl = useCallback(async () => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const provider = PreviewProviderFactory.getProvider(file.metadata["Content-Type"]);

    if (provider) {
      setLoading(true);
      const url = await provider.getPreviewUrl(file);
      setPreviewUrl(url);
      setLoading(false);
    }
  }, [file]);

  const getFile = useCallback(async () => {
    setLoading(true);

    const bucketId = location["bucketId"];
    const filePath = location["*"];

    if (!bucketId || !filePath) return undefined;

    const res = await storageService.getFileInfo(bucketId, filePath);

    setFile(res.data);
    setLoading(false);
  }, [location]);

  const handleDownloadClick = async () => {
    if (!file) return;
    await downloadService.downloadFile(file.bucket, file.name, file.fullName);
  };

  useEffect(() => {
    getFile();
  }, [getFile]);

  useEffect(() => {
    handleGetPreviewUrl();
  }, [handleGetPreviewUrl]);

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
          onClick={handleDownloadClick}
          onlyIcon={deviceSize === DeviceSize.SM}
        />}
        <LanguageSelect />
        <SettingsMenu />
      </header>
      <div className={`filepage__container ${(loading || !file) && "loading"}`}>
        {(loading)
          ? <UILoader />
          :
          <>
            {file ?
              <>
                <div className="filepage__viewer">
                  <FileViewer fileInfo={file} previewUrl={previewUrl} />
                </div>
                <UIText view="secondary" size="l" lineHeight="m" align="center">{file.name}</UIText>
              </>
              :
              <UIText view="secondary" size="l" lineHeight="m" align="center">{t("texts.fileNotFound")}</UIText>
            }
          </>
        }
      </div>
    </div>
  );
};