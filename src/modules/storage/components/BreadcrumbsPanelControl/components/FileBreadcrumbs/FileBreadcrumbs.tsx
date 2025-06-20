import { FC } from "react";
import { IconArrowRight } from "@consta/icons/IconArrowRight";
import { IconHome } from "@consta/icons/IconHome";
import { IconBackward } from "@consta/icons/IconBackward";
import { Text } from "@consta/uikit/Text";

export interface IFileBreadcrumbsProps {
  selectedFileName: string;
  filePropertyPart: string,
  onFileClick(): void;
  onRootClick?(): void;
  onReturnClick?(): void;
  hasRootAction?: boolean;
  hasBackAction?: boolean;
}

export const FileBreadcrumbs: FC<IFileBreadcrumbsProps> = ({
  selectedFileName,
  filePropertyPart,
  onFileClick,
  onRootClick,
  onReturnClick,
  hasRootAction = true,
  hasBackAction = false
}) => {
  const fileClickHandle = () => {
    if (filePropertyPart) {
      onFileClick();
    }
  };

  const separator = <div className="breadcrumb-folders__separator">
    <IconArrowRight view="primary" size="xs" />
  </div>;

  return (
    <>
      {hasBackAction && <div className="breadcrumb-folders__home" onClick={() => onReturnClick ? onReturnClick() : {}}>
        <IconBackward view="primary" size="xs" />
      </div>}
      {hasRootAction && <div className="breadcrumb-folders__home" onClick={() => onRootClick ? onRootClick() : {}}>
        <IconHome view="primary" size="xs" />
      </div>}
      <div style={{ display: "flex", flexDirection: "row" }}>
        {separator}
      </div>
      {selectedFileName && (
        <>
          <div className={"breadcrumb-folders__file-item file-item-clicable"} onClick={() => fileClickHandle()}>
            <Text view="secondary" size="s" weight="regular">{selectedFileName}</Text>
          </div>
          {filePropertyPart && separator}
          {filePropertyPart && <Text size="s" view="primary">{filePropertyPart}</Text>}
        </>
      )}
    </>
  );
};
