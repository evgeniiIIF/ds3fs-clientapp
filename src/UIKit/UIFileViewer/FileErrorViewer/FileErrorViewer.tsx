import { secondaryTextProps } from "@share/textProps";
import { UIText } from "@UIKit";
import React, { FC, useMemo } from "react";
import "./FileErrorViewer.scss";
import { useTranslation } from "react-i18next";

interface FileErrorViewerProps {
  errorCode: number;
}
export const FileErrorViewer: FC<FileErrorViewerProps> = ({
  errorCode
}) => {
  const { t } = useTranslation();
  const title = useMemo(() => {
    switch (errorCode) {
      case 403: return "texts.viewFileNotAllowed";
      case 404: return "texts.fileNotFound";
      default: return "texts.fileGetError";
    }
  }, [errorCode]);

  return (
    <div className="file-error-viewer">
      <div className="file-error-viewer__text">
        <UIText {...secondaryTextProps}>{t(title)}</UIText>
      </div>
    </div>
  );
};
