import "./PDFViewer.scss";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/esm/Page/TextLayer.css";
import React, { useCallback, useRef, useState } from "react";
import { ListItem, Virtuoso, VirtuosoHandle } from "react-virtuoso";
import { PageCallback } from "react-pdf/dist/cjs/shared/types";
import { BucketFileInfo } from "@storage/models";
import { UILoader } from "../../UILoader/UILoader";
import { PDFPreview } from "../PDFPreview/PDFPreview";
import { ViewerActionPanel } from "../ViewerActionPanel/ViewerActionPanel";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.js";

interface PDFViewerProps {
  previewUrl: string;
  fileInfo: BucketFileInfo;
  openFullscreen: () => void;
  closeFullscreen?: () => void;
}

// нужен чтобы задать верную высоту страницы. если принудительно не задавать высоту,
//  то при прокрутке возникает баг скролла (прыжок через несколько  страниц)
const verticalPageIndentation = 20;

export const PDFViewer: React.FC<PDFViewerProps> = ({
  previewUrl,
  fileInfo,
  openFullscreen,
  closeFullscreen
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<boolean>(false)
  const [pageHeight, setPageHeight] = useState<number>(0);
  const [scale, setScale] = useState<number>(1);
  const [numPages, setNumPages] = useState<number>(0);
  const [visiblePage, setVisiblePage] = useState<number>(1);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const virtuosoRef = useRef<VirtuosoHandle>(null);
  const scrollTopRef = useRef<number>(0);
  const [isScrolling, setScrolling] = useState<boolean>(false);
  const [isScrollingByClick, setScrollingByClick] = useState<boolean>(false);
  const listData: React.MutableRefObject<Array<ListItem<unknown>>> = useRef([]);
  const itemsRenderedHandler = useCallback(
    (items: Array<ListItem<unknown>>) => (listData.current = items),
    []
  );

  const getDocumentWidth = (previewOpen: boolean = false) => {
    if (closeFullscreen) {
      return 605;
    }
    if (previewOpen) {
      return 375;
    }
    return 475;
  };

  const handlePreviewOpen = () => {
    setPreviewOpen(!previewOpen);
  };

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setLoading(false);
  };

  const onDocumentLoadError = () => {
    setLoadError(true);
    setLoading(false);
  };

  const onPageLoadSuccess = (page: PageCallback) => {
    const newHeight = Math.round(page.height) + verticalPageIndentation;
    setPageHeight(newHeight);
  };

  const renderPage = (index: number) => {
    return (
      <div
        key={index}
        className="pdf-viewer__page-container"
        style={{ height: pageHeight }}
      >
        <Page
          className={"pdf-viewer__page"}
          pageIndex={index}
          width={getDocumentWidth(previewOpen)}
          scale={scale}
          loading={null}
          renderTextLayer={false}
          onLoadSuccess={onPageLoadSuccess}
        />
      </div>
    );
  };

  const onScrollHandler = (scrollTop: number) => {
    if (!scrollTop || !isScrolling) {
      return;
    }
    if (isScrollingByClick) {
      setScrollingByClick(false);
      return;
    }
    scrollTopRef.current = scrollTop;
    let newIndex: number | null = null;
    const offset = scrollTop;

    const item = listData.current.find(x => {
      const detectedItemSize = x.size * 3 / 4;
      return offset >= x.offset
        ? offset <= x.offset + detectedItemSize
        : offset > x.offset - detectedItemSize;
    });
    if (item) {
      newIndex = item.index;
      setVisiblePage(newIndex + 1);
    }
  };

  const handleSetVisiblePage = (value: number) => {
    setVisiblePage(value);
    virtuosoRef.current?.scrollToIndex(value - 1);
  };

  return (
    <>
      <ViewerActionPanel 
        visiblePage={visiblePage}
        setVisiblePage={handleSetVisiblePage}
        numPages={numPages}
        setScale={setScale}
        scale={scale}
        openFullscreen={openFullscreen}
        closeFullscreen={closeFullscreen}
        handlePreviewOpen={handlePreviewOpen}
        loading={loading}
        loadError={loadError}
        fileName={fileInfo.name}
      />
      <div style={{ height: "100%", display: "grid", gridTemplateColumns: `${previewOpen ? "175px 1fr" : "1fr"}` }}>
        <PDFPreview
          previewUrl={previewUrl}
          visiblePage={visiblePage}
          setVisiblePage={handleSetVisiblePage}
          numPages={numPages}
          setNumPages={setNumPages}
          previewOpen={previewOpen}
        />
        <div className="pdf-viewer" >
          <Document
            file={previewUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
            onLoadStart={() => setLoading(true)}
            loading={null}
            className={"pdf-viewer__document"}
          >
            {loading && (
              <div className="pdf-viewer__loader">
                <UILoader />
              </div>
            )}
            {!loading && (loadError ? (
              <div className="pdf-viewer__error">При загрузке файла произошла ошибка</div>
            ) : (
              <Virtuoso
                ref={virtuosoRef}
                style={{ height: "100%" }}
                totalCount={numPages || 0}
                itemContent={renderPage}
                onScroll={(scroll) => onScrollHandler(scroll.currentTarget.scrollTop)}
                isScrolling={(isScrolling) => setScrolling(isScrolling)}
                itemsRendered={itemsRenderedHandler}
              />
            ))}
          </Document>
        </div>
      </div>
    </>
  );
};
