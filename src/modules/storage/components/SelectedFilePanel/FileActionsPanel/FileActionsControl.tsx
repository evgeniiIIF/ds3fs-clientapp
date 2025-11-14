import { FC, useEffect, useState } from "react";
import { BucketFileInfo } from "@storage/models";
import { downloadService, objectsExplorerService } from "@storage/services";
import { UIButton } from "@UIKit";
import { IconDownload } from "@consta/icons/IconDownload";
import { IconTrash } from "@consta/icons/IconTrash";
import { IconEye } from "@consta/icons/IconEye";
import { IconTree } from "@consta/icons/IconTree";
import { IconCopy } from "@consta/icons/IconCopy";
import { IconPriceLabel } from "@consta/icons/IconPriceLabel";
import { useTranslation } from "react-i18next";
import { useObservable } from "@share/hooks";
import { runControlAction } from "@storage/states/exploreState.service";
import { ControlAction } from "@storage/states/model";
import { useUserActions } from "@storage/hooks/useUserActions";
import "./FileActionsControl.scss";
import { joinPaths } from "@share/helpers";
import { copyText } from "@storage/helper/ui.helper";
import { ModalContainer } from "@share/services/modals/components/modalContainer";
import { SubscribesDialog } from "@storage/services/modals/components/subcribesDialog/subcribesDialog";
import { IconRing } from "@consta/icons/IconRing";
import { TreeTypes } from "@storage/slices/bucketObjects/bucketObjects-types";
import { useSettings } from "@storage/context/SettingsContext";
import { PreviewProviderFactory } from "@storage/providers/PreviewProviderFactory";

export interface IFileActionsControlProps {
  fileInfo: BucketFileInfo;
  viewMode: boolean;
  enableViewMode?: () => void;
  onFileDelete(): void;
  openEditTagsDialog: () => void;
}

export const FileActionsControl: FC<IFileActionsControlProps> = ({
  fileInfo,
  enableViewMode,
  viewMode,
  onFileDelete,
  openEditTagsDialog,
}) => {

  const [deleteButtonVisibility, setDeleteButtonVisibility] = useState<boolean>(false);
  const [downloadButtonEnabled, setDownloadButtonEnabled] = useState<boolean>(false);
  const [viewButtonVisibility, setViewButtonVisibility] = useState<boolean>(false);
  const [tagsButtonVisibility, setTagsButtonVisibility] = useState<boolean>(false);
  const [isModalActive, setIsModalActive] = useState<boolean>(false);
  const [viewVersionsButtonVisibility, setViewVersionsButtonVisibility] = useState<boolean>(false);
  const [isCopyLink, setIsCopyLink] = useState<boolean>(false);

  const { withNotifications } = useSettings();
  const userActions = useUserActions(fileInfo.prefix);

  useEffect(() => {
    setDeleteButtonVisibility(userActions.delete);
    setTagsButtonVisibility(userActions.addTags);
    setDownloadButtonEnabled(userActions.download);
    setViewButtonVisibility(
      userActions.viewContent && PreviewProviderFactory.canPreview(fileInfo.contentType, fileInfo.extension)
    );
    setViewVersionsButtonVisibility(userActions.fileVersions);
  }, [userActions, fileInfo.contentType, fileInfo.extension]);

  const isLoadingDownloadFile = useObservable<boolean>(downloadService.isLoadingDownloadFile);
  const handleDownloadClick = async () => {
    await downloadService.downloadFile(fileInfo.bucket, fileInfo.name, fileInfo.prefix);
  };
  const showFileVersionModal = useObservable<boolean>(objectsExplorerService.showFileVersionModal);

  const handleFileVersionClick = () => {
    if (!showFileVersionModal) {
      runControlAction(ControlAction.ShowFileVersions);
    }
    objectsExplorerService.getFileVersions(fileInfo);
  };

  const copyLinkHandler = () => {
    const { bucket, prefix } = fileInfo;
    const url = new URL(joinPaths([window.location.origin, "f", bucket, prefix], true)).toString();

    copyText(url, () => {
      setIsCopyLink(true);

      setTimeout(() => {
        setIsCopyLink(false);
      }, 2000);
    });
  };

  const subscribesClickHandler = () => {
    setIsModalActive(true);
  };

  const { t } = useTranslation();

  return (
    <>
      <ul className={`file-actions-control ${viewMode ? "file-actions-control--view-mode" : ""}`}>
        {downloadButtonEnabled && <li className="file-actions-control__item">
          <UIButton
            label={t("buttons.download")}
            onClick={() => handleDownloadClick()}
            loading={isLoadingDownloadFile}
            data-testid={"file-panel-download-btn"}
            iconLeft={IconDownload}
            customVariant="green"
            width="full"
            onlyIcon={viewMode}
          />
        </li>}
        {deleteButtonVisibility && <li className="file-actions-control__item">
          <UIButton
            label={t("buttons.delete")}
            onClick={() => onFileDelete()}
            iconLeft={IconTrash}
            data-testid={"file-panel-delete-btn"}
            customVariant="gray"
            width="full"
            onlyIcon={viewMode}
          />
        </li>}
        {!viewMode && enableViewMode && viewButtonVisibility && (
          <UIButton
            label={t("buttons.view")}
            onClick={() => enableViewMode()}
            iconLeft={IconEye}
            data-testid={"file-panel-view-btn"}
            customVariant="gray"
            width="full"
          />
        )}
        {fileInfo.fileVersionId && viewVersionsButtonVisibility && (
          <li className="file-actions-control__item">
            <UIButton
              label={t("buttons.showVersions")}
              data-testid={"file-panel-show-versions-btn"}
              onClick={() => handleFileVersionClick()}
              iconLeft={IconTree}
              customVariant="gray"
              width="full"
            />
          </li>
        )}
        {tagsButtonVisibility && <li className="file-actions-control__item">
          <UIButton
            label={t("buttons.tags")}
            data-testid={"file-panel-tags-btn"}
            onClick={openEditTagsDialog}
            iconLeft={IconPriceLabel}
            customVariant="gray"
            width="full"
          />
        </li>}
        <li className="file-actions-control__item">
          <UIButton
            label={t(isCopyLink ? "buttons.copyLinkSuccess" : "buttons.copyLink")}
            onClick={copyLinkHandler}
            iconLeft={IconCopy}
            data-testid={"file-panel-copy-link-btn"}
            view={isCopyLink ? "primary" : "ghost"}
            width="full"
            onlyIcon={viewMode}
          />
        </li>
        {withNotifications && <li className="file-actions-control__item">
          <UIButton
            label="Подписки"
            onClick={subscribesClickHandler}
            iconLeft={IconRing}
            view={"ghost"}
            width="full"
            iconSize="s"
          />
        </li>}
      </ul>

      {withNotifications && isModalActive && (
        <ModalContainer>
          <SubscribesDialog object={{ ...fileInfo, type: TreeTypes.file }} onClose={() => { setIsModalActive(false); }}></SubscribesDialog>
        </ModalContainer>
      )}
    </>
  );
};
