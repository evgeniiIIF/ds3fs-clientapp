import { IconClose } from "@consta/icons/IconClose";
import { FileActionsControl } from "@storage/components";
import { BucketFileInfo } from "@storage/models";
import { getFileSizeDisplayFormat, getValueOrDashDisplayFormat } from "@storage/helper/ui.helper";
import { getFullDateTimeDisplayFormat } from "@share/helpers";
import { UIText } from "@UIKit";
import { Dispatch, FC, SetStateAction } from "react";
import { useTranslation } from "react-i18next";
import "./FileInfoControl.scss";
import { ObjectsInfoList } from "@storage/components/ObjectsInfoList/ObjectsInfoList";
import { PreviewProviderFactory } from "@storage/providers/PreviewProviderFactory";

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

  const cssRootName = "file-info-control";
  const cn = (el: string = "") => {
    if (!el) {
      return cssRootName;
    }
    return `${cssRootName}__${el}`;
  };

  const contentType = PreviewProviderFactory.getEffectiveMimeType(fileInfo.contentType, fileInfo.extension);
  const tags = fileInfo.tags;

  const { t } = useTranslation();

  const sizeValue = getFileSizeDisplayFormat(fileInfo.size) +
    (fileInfo.size >= 1024
      ? ` (${new Intl.NumberFormat("ru-RU").format(fileInfo.size)} ${t("measure.B")})`
      : "");

  return (
    <div className={cn()}>
      <div className={cn("title")} onClick={onRefresh}>
        <UIText view="secondary" size="l" lineHeight="m">{fileInfo.name}</UIText>
      </div>
      <div className={cn("actions")}>
        <FileActionsControl
          fileInfo={fileInfo}
          onFileDelete={onFileDelete}
          enableViewMode={enableViewMode}
          viewMode={viewMode}
          openEditTagsDialog={openEditTagsDialog}
        ></FileActionsControl>
      </div>

      <ObjectsInfoList id={fileInfo.id} items={[
        { title: t("headers.format"), value: contentType },
        { title: t("headers.size"), value: sizeValue },
        { title: t("headers.uploadedBy"), value: getValueOrDashDisplayFormat(fileInfo.userName) },
        { title: t("headers.dateModified"), value: getFullDateTimeDisplayFormat(fileInfo.lastModifiedDate) },
        { title: t("headers.uploadDate"), value: getFullDateTimeDisplayFormat(fileInfo.createDate) },
        {
          title: t("headers.tags"),
          value: tags.length > 0 ? (
            <div className={cn("tag-list")}>
              {tags.map((t) => (
                <div key={t.id} className={cn("tag-list__tag")}>
                  {t.value}
                </div>
              ))}
            </div>
          ) : "-"
        },
      ]} />

      <button className={cn("close")} onClick={handleClose}>
        <IconClose view="primary" size="s" />
      </button>
    </div>
  );
};
