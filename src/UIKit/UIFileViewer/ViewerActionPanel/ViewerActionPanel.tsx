import "./ViewerActionPanel.scss";
import { Text } from "@consta/uikit/Text";
import { IconAdd } from "@consta/icons/IconAdd";
import { IconRemove } from "@consta/icons/IconRemove";
import { IconHamburger } from "@consta/icons/IconHamburger";
import { Button } from "@consta/uikit/Button";
import { FC, useEffect, useState } from "react";
import { IconExpand } from "@consta/icons/IconExpand";
import { TextField } from "@consta/uikit/TextField";
import { IconCollapse } from "@consta/icons/IconCollapse";
import { IconEdit } from "@consta/icons/IconEdit";
import { IconSave } from "@consta/icons/IconSave";
import { IconEye } from "@consta/icons/IconEye";
import { useObservable } from "@share/hooks";
import { DocViewerModel, IVisibleActionsComponents } from "@storage/models/docViewer.model";
import { IconDocAdd } from "@consta/icons/IconDocAdd";
import { UplaodFileOptionsEnum } from "@storage/services";
import { t } from "i18next";
import { useUserActions } from "@storage/hooks/useUserActions";
import { getParentPrefix } from "@storage/slices/bucketObjects/bucketObjects-helpers";

interface ViewerActionPanelProps {
  loading: boolean;
  loadError: boolean;
  clickFullscreen: () => void;
  docViewerModel: DocViewerModel;
  scrollToIndex?: (value: number) => void;
  handleEditOpen?: () => void
  handlePreviewOpen?: () => void;
  handleSave?: (option: UplaodFileOptionsEnum) => void;
}

export const ViewerActionPanel: FC<ViewerActionPanelProps> = ({
  loading,
  loadError,
  clickFullscreen,
  docViewerModel,
  scrollToIndex,
  handleEditOpen,
  handlePreviewOpen,
  handleSave,
}) => {
  const isEdit = useObservable<boolean>(docViewerModel.isEdit);
  const scale = useObservable<number>(docViewerModel.scale);
  const numPages = useObservable<number>(docViewerModel.numPages);
  const visiblePage = useObservable<number>(docViewerModel.visiblePage);
  const docModify = useObservable<boolean>(docViewerModel.docModify);
  const visibleActions = useObservable<IVisibleActionsComponents>(docViewerModel.visibleActions);
  const docName = useObservable<string>(docViewerModel.docName);
  const isFullscreen = useObservable<boolean>(docViewerModel.isFullscreen);

  const userActions = useUserActions(getParentPrefix(docName));

  const [scaleValue, setScaleValue] = useState<number>(Math.round(scale * 100));
  const [visiblePageValue, setVisiblePageValue] = useState<number>(visiblePage);

  const handleSetVisiblePage = () => {
    if (scrollToIndex && visiblePage !== visiblePageValue) {
      const result = visiblePageValue === 0 ? 1 : visiblePageValue > numPages ? numPages : visiblePageValue;
      docViewerModel.setVisiblePage(result);
      setVisiblePageValue(result);
      scrollToIndex(result);
    }
  };
  const handleScale = (value: number) => {
    setScaleValue(scaleValue + (value * 100));
    docViewerModel.setScale(scale + value);
  };

  const handleSetScale = () => {
    const result = scaleValue < 25 ? 25 : scaleValue > 500 ? 500 : scaleValue;
    docViewerModel.setScale(Number((result / 100).toFixed(2)));
    setScaleValue(result);
  };

  useEffect(() => {
    setVisiblePageValue(visiblePage);
  }, [visiblePage]);

  return (
    <div className="viewer-action-panel">
      {(!loading && !loadError) && (
        <>
          <div className="viewer-action-panel__container left">
            {visibleActions.preview && (
              <Button
                view="clear"
                size="xs"
                iconSize="s"
                onlyIcon
                iconLeft={IconHamburger}
                onClick={handlePreviewOpen}
              />
            )}
            {visibleActions.docName && (
              <span className="viewer-action-panel__doc-name">{docName}</span>
            )}
          </div>
          <div className="viewer-action-panel__container">
            {visibleActions.pages && (
              <div className="viewer-action-panel__pages">
                <TextField
                  className="viewer-action-panel__pages__input"
                  size="xs"
                  min={1}
                  max={numPages}
                  value={visiblePageValue.toString()}
                  onChange={(value) => setVisiblePageValue(Number(value))}
                  onFocus={(e: React.FocusEvent<HTMLInputElement>) => e.target.select()}
                  onBlur={() => handleSetVisiblePage()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSetVisiblePage();
                    }
                  }}
                  type="number"
                  incrementButtons={false}
                />
                <Text>/</Text>
                <Text>{numPages}</Text>
              </div>
            )}
            {visibleActions.scale && (
              <div className="viewer-action-panel__scale">
                <Button
                  view="clear"
                  size="xs"
                  iconSize="s"
                  onClick={() => handleScale(-0.1)}
                  onlyIcon
                  iconLeft={IconRemove}
                  disabled={scaleValue <= 25}
                />
                <TextField
                  className="viewer-action-panel__scale__input"
                  size="xs"
                  min={0}
                  max={500}
                  value={scaleValue.toString()}
                  onChange={(value) => setScaleValue(Number(value))}
                  onFocus={(e: React.FocusEvent<HTMLInputElement>) => e.target.select()}
                  onBlur={() => handleSetScale()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSetScale();
                    }
                  }}
                  type="number"
                  incrementButtons={false}
                  rightSide={"%"}
                />
                <Button
                  view="clear"
                  size="xs"
                  iconSize="s"
                  onClick={() => handleScale(0.1)}
                  onlyIcon
                  iconLeft={IconAdd}
                  disabled={scaleValue >= 500}
                />
              </div>
            )}

          </div>
          <div className="viewer-action-panel__container right">
            {(handleSave && isEdit) && (
              <Button
                view="clear"
                size="xs"
                iconSize="s"
                onlyIcon
                iconLeft={IconSave}
                onClick={() => handleSave(UplaodFileOptionsEnum.None)}
                disabled={!docModify}
                title={t("buttons.save")}
              />
            )}
            {(handleSave && isEdit) && (
              <Button
                view="clear"
                size="xs"
                iconSize="s"
                onlyIcon
                iconLeft={IconDocAdd}
                onClick={() => handleSave(UplaodFileOptionsEnum.NewVersion)}
                disabled={!docModify}
                title={t("buttons.saveNewVersion")}
              />
            )}
            {visibleActions.edit && userActions.editFiles && (
              <Button
                view="clear"
                size="xs"
                iconSize="s"
                onClick={handleEditOpen}
                onlyIcon
                iconLeft={isEdit ? IconEye : IconEdit}
                title={t("buttons.toChange")}
              />
            )}
            <Button
              view="clear"
              size="xs"
              iconSize="s"
              onClick={() => clickFullscreen()}
              onlyIcon
              iconLeft={isFullscreen ? IconCollapse : IconExpand}
              title={t(isFullscreen ? "buttons.collapse" : "buttons.expand")}
            />
          </div>
        </>
      )}
    </div>
  );
};