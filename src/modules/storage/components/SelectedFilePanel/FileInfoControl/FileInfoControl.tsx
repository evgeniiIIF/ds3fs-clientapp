import { IconClose } from "@consta/icons/IconClose";
import { Text } from "@consta/uikit/Text";
import { FileActionsControl } from "@storage/components";
import { BucketFileInfo } from "@storage/models";
import { getFileSizeDisplayFormat, getValueOrDashDisplayFormat } from "@storage/helper/ui.helper";
import { getFullDateTimeDisplayFormat } from "@share/helpers";
import { UIText } from "@UIKit";
import { Dispatch, FC, ReactElement, SetStateAction } from "react";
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

  const cssRootName = "file-info-control";
  const cn = (el: string = "") => {
    if (!el) {
      return cssRootName;
    }
    return `${cssRootName}__${el}`;
  };

  const contentType = fileInfo.contentType;
  const tags = fileInfo.tags;

  const { t } = useTranslation();

  const createListElement = (caption: string, value: string): ReactElement<HTMLLIElement> => {
    return <li className={cn("item")}>
      <div className={cn("item-name")}>
        <Text view="primary" size="xs" lineHeight="m">{caption}</Text>
      </div>
      <div className={cn("item-value")} title={value}>
        <Text view="secondary" size="s" lineHeight="m">{value}</Text>
      </div>
    </li>;
  };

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
      <ul className={cn("info")}>

        {createListElement(t("headers.format"), contentType)}
        {createListElement(t("headers.size"), sizeValue)}
        {createListElement(t("headers.uploadedBy"), getValueOrDashDisplayFormat(fileInfo.userName))}
        {createListElement(t("headers.dateModified"), getFullDateTimeDisplayFormat(fileInfo.lastModifiedDate))}
        {createListElement(t("headers.uploadDate"), getFullDateTimeDisplayFormat(fileInfo.createDate))}

        <li className={cn("item")}>
          <div className={cn("item-name")}>
            <Text view="primary" size="xs">{t("headers.tags")}</Text>
          </div>
          {tags.length > 0 ? (
            <div className={cn("tag-list")}>
              {tags.map((t) => (
                <div key={t.id} className={cn("tag-list__tag")}>
                  {t.value}
                </div>
              ))}
            </div>
          ) : <div className={cn("item-value")}>
            <Text view="secondary" size="s">-</Text>
          </div>}
        </li>
      </ul>
      <button className={cn("close")} onClick={handleClose}>
        <IconClose view="primary" size="s" />
      </button>
    </div>
  );
};
