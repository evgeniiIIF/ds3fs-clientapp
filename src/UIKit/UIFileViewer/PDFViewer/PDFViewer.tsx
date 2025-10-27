import "./PDFViewer.scss";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/esm/Page/TextLayer.css";
import { useObservable } from "@share/hooks";
import { DocViewerModel, DocViewerType } from "@storage/models/docViewer.model";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ListItem, Virtuoso, VirtuosoHandle } from "react-virtuoso";
import { PageCallback } from "react-pdf/dist/cjs/shared/types";
import { UIText } from "@UIKit";
import { secondaryTextProps } from "@share/textProps";
import { UILoader } from "../../UILoader/UILoader";
import { PDFPreview } from "../PDFPreview/PDFPreview";
import { ViewerActionPanel } from "../ViewerActionPanel/ViewerActionPanel";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.js";

interface PDFViewerProps {
  previewUrl: string;
  docViewerModel: DocViewerModel;
  openFullscreen: () => Promise<void>
  closeFullscreen?: () => void;
}

// нужен чтобы задать верную высоту страницы. если принудительно не задавать высоту,
//  то при прокрутке возникает баг скролла (прыжок через несколько  страниц)
const verticalPageIndentation = 20;
export const PDFViewer: React.FC<PDFViewerProps> = ({
  previewUrl,
  docViewerModel,
  openFullscreen,
  closeFullscreen,
}) => {
  const visiblePage = useObservable<number>(docViewerModel.visiblePage);
  const numPages = useObservable<number>(docViewerModel.numPages);
  const scale = useObservable(docViewerModel.scale);

  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [pageHeight, setPageHeight] = useState<number>(0);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const virtuosoRef = useRef<VirtuosoHandle>(null);
  const scrollTopRef = useRef<number>(0);
  const isScrolling = useRef<boolean>(false);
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
    docViewerModel.setNumPages(numPages);
    setLoading(false);
    docViewerModel.setVisibleActionsComponents(closeFullscreen ? DocViewerType.pdfFullscreen : DocViewerType.pdf);
    setTimeout(() => {
      scrollToIndex(visiblePage);
    }, 100);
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
    if (!scrollTop || !isScrolling.current) {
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
      docViewerModel.setVisiblePage(newIndex + 1);
    }
  };

  const scrollToIndex = (value: number) => {
    virtuosoRef.current?.scrollToIndex(value - 1);
  };

  const handleClickFullscreen = () => {
    if (closeFullscreen) {
      docViewerModel.setVisibleActionsComponents(DocViewerType.pdf);
      closeFullscreen();
    } else {
      openFullscreen();
    }
  };

  useEffect(() => {
    if (!isScrolling.current) {
      scrollToIndex(visiblePage);
    }
  }, [visiblePage]);

  return (
    <div className="doc-container">
      <ViewerActionPanel
        docViewerModel={docViewerModel}
        scrollToIndex={scrollToIndex}
        clickFullscreen={handleClickFullscreen}
        handlePreviewOpen={handlePreviewOpen}
        loading={loading}
        loadError={loadError}
      />
      <div style={{ height: "100%", display: "grid", gridTemplateColumns: `${previewOpen ? "175px 1fr" : "1fr"}` }}>
        <PDFPreview
          docViewerModel={docViewerModel}
          previewUrl={previewUrl}
          visiblePage={visiblePage}
          previewOpen={previewOpen}
        />
        <div className="pdf-viewer" >
          {loadError ? (
            <UIText className="pdf-viewer__error" {...secondaryTextProps} >При загрузке файла произошла ошибка</UIText>
          ) : (
            <Document
              file={previewUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              onLoadStart={() => setLoading(true)}
              loading={null}
              className={"pdf-viewer__document"}
            >
              {loading ? (
                <div className="pdf-viewer__loader">
                  <UILoader />
                </div>
              ) : (
                <Virtuoso
                  ref={virtuosoRef}
                  style={{ height: "100%" }}
                  totalCount={numPages || 0}
                  itemContent={renderPage}
                  onScroll={(scroll) => onScrollHandler(scroll.currentTarget.scrollTop)}
                  isScrolling={(t) => { isScrolling.current = t; }}
                  itemsRendered={itemsRenderedHandler}
                />
              )}
            </Document>
          )}
        </div>
      </div>
    </div>
  );
};
