import { useState, useRef, ReactNode, FC } from "react";
import "./SplitPanel.scss";

interface SplitPaneProps {
  children: ReactNode[];
  isShowMd: boolean;
  toggleShowMd: (state: boolean) => void;
}

export const SplitPanel: FC<SplitPaneProps> = ({ children,isShowMd,toggleShowMd }) => {
  const [leftWidth, setLeftWidth] = useState<number>(230); // Начальная ширина левой области
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const resizeRef = useRef<number | null>(null);

  const startResizing = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsResizing(true);
    resizeRef.current = e.clientX;
  };

  const stopResizing = () => {
    setIsResizing(false);
  };

  const resize = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isResizing && resizeRef.current !== null) {
      const newWidth = leftWidth + (e.clientX - resizeRef.current);
      resizeRef.current = newWidth;
      setLeftWidth(newWidth);
    }
  };

  return (
    <div
      className="split-pane"
      onMouseMove={resize}
      onMouseUp={stopResizing}
      style={{ flexWrap: "nowrap", cursor: isResizing ? "col-resize" : "" }}
    >
      <div
        className={`split-pane__left ${isShowMd ? 'show' : ''}`}
        style={{
          width: `${leftWidth}px`,
          pointerEvents: isResizing ? "none" : "auto",
        }}
      >
        {children[0]}
        <div
          className={`split-pane__splitter ${isResizing ? "split-pane__splitter--active" : ""}`}
          onMouseDown={startResizing}
        />
      </div>
      <div
        className="split-pane__right"
        style={{ pointerEvents: isResizing ? "none" : "auto" }}
      >
        {children[1]}
      </div>
    </div>
  );
};
