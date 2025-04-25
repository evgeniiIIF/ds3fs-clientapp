import "./PDFPreview.scss";
import { Document, Page } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/esm/Page/TextLayer.css";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ListItem, Virtuoso, VirtuosoHandle } from "react-virtuoso";
import { DocumentCallback, PageCallback } from "react-pdf/dist/cjs/shared/types";
import { useObservable } from "@share/hooks";
import { DocViewerModel } from "@storage/models/docViewer.model";
import { UILoader } from "../../UILoader/UILoader";

interface PDFPreviewProps {
  docViewerModel: DocViewerModel;
  previewUrl: string;
  visiblePage: number
  previewOpen: boolean;
}

// нужен чтобы задать верную высоту страницы. если принудительно не задавать высоту,
//  то при прокрутке возникает баг скролла (прыжок через несколько  страниц)
const verticalPageIndentation = 70;

const pageWidth = 140;

export const PDFPreview: React.FC<PDFPreviewProps> = ({
  docViewerModel,
  previewUrl,
  visiblePage,
  previewOpen
}) => {
  const numPages = useObservable<number>(docViewerModel.numPages);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [pageHeight, setPageHeight] = useState<number>(0);
  const pageRef = useRef<HTMLDivElement >(null);
  const virtuosoRef = useRef<VirtuosoHandle>(null);
  const listData: React.MutableRefObject<Array<ListItem<unknown>>> = useRef([]);
  const itemsRenderedHandler = useCallback(
    (items: Array<ListItem<unknown>>) => (listData.current = items),
    []
  );

  const onDocumentLoadSuccess = (pdf: DocumentCallback) => {
    docViewerModel.setNumPages(pdf.numPages);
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
    const pageNumber = index + 1;
    return (
      <div
        key={index}
        className="pdf-preview__page-container"
        style={{ height: pageHeight }}
        onClick={() => docViewerModel.setVisiblePage(pageNumber)}
      >
        <Page
          inputRef={pageRef}
          className={`pdf-preview__page ${visiblePage === pageNumber ? "current" : ""}`}
          pageIndex={index}
          width={pageWidth}
          loading={null}
          renderTextLayer={false}
          onLoadSuccess={onPageLoadSuccess}
        >
        </Page>
        <div className="pdf-preview__number">{pageNumber}</div>
      </div>
    );
  };

  useEffect(() => {
    virtuosoRef.current?.scrollToIndex(visiblePage - 1);
  }, [visiblePage]);

  return (
    <>
      <div className="pdf-preview" style={{ width: "175px", display: `${previewOpen ? "block" : "none"}` }}>
        <Document
          file={previewUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          onLoadStart={() => setLoading(true)}
          loading={null}
          className={"pdf-preview__document"}
        >
          {loading && (
            <div className="pdf-preview__loader">
              <UILoader />
            </div>
          )}
          {!loading && (loadError ? (
            <div className="pdf-preview__error">Ошибка</div>
          ) : (
            <Virtuoso
              ref={virtuosoRef}
              style={{ height: "100%" }}
              totalCount={numPages || 0}
              itemContent={renderPage}
              itemsRendered={itemsRenderedHandler}
              overscan={{ main: 1000, reverse: 1000 }}
            />
          ))}
        </Document>
      </div>
    </>
  );
};
