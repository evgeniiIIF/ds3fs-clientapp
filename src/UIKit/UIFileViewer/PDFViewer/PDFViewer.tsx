import * as React from "react";
import { LocalizationMap, Viewer, Worker } from "@react-pdf-viewer/core";
import { defaultLayoutPlugin } from "@react-pdf-viewer/default-layout";
import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/default-layout/lib/styles/index.css";
import ru_RU from "@react-pdf-viewer/locales/lib/ru_RU.json";
import { UILoader } from "@UIKit";
import "./PDFViewer.scss";

interface PDFViewerProps {
  previewUrl: string;
}
export const PDFViewer: React.FC<PDFViewerProps> = ({ previewUrl }) => {
  const defaultLayoutPluginInstance = defaultLayoutPlugin();

  return (
    <div className="pdf-viewer">
      <Worker workerUrl={`${process.env.PUBLIC_URL}/pdf.worker.js`}>
        <div className="pdf-viewer__body">
          <Viewer
            fileUrl={previewUrl}
            plugins={[defaultLayoutPluginInstance]}
            localization={ru_RU as unknown as LocalizationMap}
            renderLoader={(percentages: number) => (
              <div className="pdf-viewer__loader">
                <div className="pdf-viewer__loader-percents">
                  {Math.round(percentages)} %
                </div>
                <div className="pdf-viewer__loader-component">
                  <UILoader />
                </div>
              </div>
            )}
          />
        </div>
      </Worker>
    </div>
  );
};
