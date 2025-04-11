import "./ViewerActionPanel.scss";
import { Text } from "@consta/uikit/Text";
import { IconAdd } from "@consta/icons/IconAdd";
import { IconRemove } from "@consta/icons/IconRemove";
import { IconHamburger } from "@consta/icons/IconHamburger";
import { Button } from "@consta/uikit/Button";
import { FC, useEffect, useState } from "react";
import { IconExpand } from "@consta/icons/IconExpand";
import { TextField } from "@consta/uikit/TextField";
import { IconClose } from "@consta/icons/IconClose";

interface ViewerActionPanelProps {
  openFullscreen: () => void;
  setScale: React.Dispatch<React.SetStateAction<number>>;
  scale: number;
  loading: boolean;
  loadError: boolean;
  fileName: string;
  visiblePage?: number;
  setVisiblePage?: (value: number) => void;
  numPages?: number;
  closeFullscreen?: () => void;
  handlePreviewOpen?: () => void;
}

export const ViewerActionPanel: FC<ViewerActionPanelProps> = ({
  loading,
  loadError,
  fileName,
  visiblePage,
  setVisiblePage,
  numPages,
  setScale,
  scale,
  openFullscreen,
  closeFullscreen,
  handlePreviewOpen,
}) => {
  const [scaleValue, setScaleValue] = useState<number>(Math.round(scale * 100));
  const [visiblePageValue, setVisiblePageValue] = useState<number | undefined>(visiblePage);

  const isFullscreen = !!closeFullscreen

  const handleSetVisiblePage = () => {
    if (visiblePageValue  && numPages  && setVisiblePage && visiblePage !== visiblePageValue) {
      const result = visiblePageValue === 0 ? 1 : visiblePageValue > numPages ? numPages : visiblePageValue;
      setVisiblePage(result);
      setVisiblePageValue(result);
    }
  };
  const handleScale = (value: number) => {
    setScaleValue(scaleValue + (value * 100));
    setScale(scale + value);
  };

  const handleSetScale = () => {
    const result = scaleValue < 25 ? 25 : scaleValue > 500 ? 500 : scaleValue;
    setScale(Number((result / 100).toFixed(2)));
    setScaleValue(result);
  };

  useEffect(() => {
    setVisiblePageValue(visiblePage);
  }, [visiblePage]);

  const handleClickFullscreen = () => {
    if (closeFullscreen) {
      closeFullscreen();
    } else {
      openFullscreen();
    }
  };

  return (
    <div className="viewer-action-panel">
      {(!loading && !loadError) && (
        <>
          <div className="viewer-action-panel__container left">
            {handlePreviewOpen && (
              <Button
                view="clear"
                size="xs"
                iconSize="s"
                onlyIcon
                iconLeft={IconHamburger}
                onClick={handlePreviewOpen}
              />
            )}
            {isFullscreen && (
              <span className="viewer-action-panel__file-name">{fileName}</span>
            )}
          </div>
          <div className="viewer-action-panel__container center">
            {(numPages && visiblePageValue) && (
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
                    if (e.key ==="Enter") {
                      handleSetVisiblePage()
                    }
                  }}
                  type="number"
                  incrementButtons={false}
                />
                <Text>/</Text>
                <Text>{numPages}</Text>
              </div>
            )}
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
                  if (e.key ==="Enter") {
                    handleSetScale()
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
          </div>
          <div className="viewer-action-panel__container right">
            {closeFullscreen ? (
              <Button
                view="clear"
                size="xs"
                iconSize="s"
                onClick={() => handleClickFullscreen()}
                onlyIcon
                iconLeft={IconClose}
              /> 
            ) : (
              <Button
                view="clear"
                size="xs"
                iconSize="s"
                onClick={() => handleClickFullscreen()}
                onlyIcon
                iconLeft={IconExpand}
              />  
            )} 
          </div>
        </>
      )}
    </div>
  )
}