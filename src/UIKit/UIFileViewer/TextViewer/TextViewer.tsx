import React, {  useEffect, useRef, useState } from "react";
import { UILoader } from "@UIKit";
import { BucketFileInfo } from "@storage/models";
import { UplaodFileOptionsEnum, UploadFileWarningEnum, uploadFileProxyService } from "@storage/services";
import { mediaProxyService } from "@storage/services/mediaProxy.service";
import "./TextViewer.scss";
import { useObservable } from "@share/hooks";
import { DialogsService } from "@common/dialogs/dialogs.service";
import { DocViewerModel, DocViewerType } from "@storage/models/docViewer.model";
import { ViewerActionPanel } from "../ViewerActionPanel/ViewerActionPanel";

interface TextViewerProps {
  previewUrl: string;
  fileInfo: BucketFileInfo;
  mimeType: string;
  initialTextContent?: string
  closeFullscreen?: (text: string) => void;
}

export const TextViewer: React.FC<TextViewerProps> = ({
  previewUrl,
  fileInfo,
  mimeType,
  initialTextContent,
  closeFullscreen,
}) => {
  const [docViewerModel] = useState<DocViewerModel>(new DocViewerModel());
  const scale = useObservable<number>(docViewerModel.scale);
  const isEdit = useObservable<boolean>(docViewerModel.isEdit);
  const docModify = useObservable<boolean>(docViewerModel.docModify);

  const [loading, setLoading] = useState<boolean>(false);
  const [textContent, setTextContent] = useState(initialTextContent ?? "");
  const [loadError, setLoadError] = useState<boolean>(false);
  const [sessionDate, setSessionDate] = useState<string>(
    new Date().toISOString().replace("Z", "+00:00")
  );
  const editorRef = useRef<HTMLDivElement>(null);

  const openFullscreen = async () => {
    const returnData = await DialogsService.showDocFullscreenDialog(previewUrl, fileInfo, mimeType, textContent);
    setTextContent(returnData.textContent);
  };
  useEffect(() => {
    docViewerModel.setVisibleActionsComponents(closeFullscreen ? DocViewerType.txtEdit : DocViewerType.txt);
    docViewerModel.setDocName(fileInfo.fullName);
  }, []);

  const loadingTextContent = async () => {
    await mediaProxyService.getTextContent(previewUrl)
    .then((data) => {
      setTextContent(data);
      setLoading(false);
    })
    .catch(() => {
      setLoadError(true);
      setLoading(false);
    });
  };  
  
  useEffect(() => {
    if (!textContent) {
      setLoading(true);
      loadingTextContent();
    }

  }, [previewUrl]);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = textContent;
      editorRef.current.style.height = "auto";
      editorRef.current.style.height = `${editorRef.current.scrollHeight}px`;
    }
  }, [textContent, editorRef, isEdit]);

  const handleChange = () => {
    if (editorRef.current) {
      docViewerModel.setDocModify(editorRef.current.innerHTML !== textContent);
      editorRef.current.style.height = "auto";
      editorRef.current.style.height = `${editorRef.current.scrollHeight}px`;
    }
  };

  const handleSave = async (option: UplaodFileOptionsEnum) => {
    const text = editorRef.current?.innerHTML;
    if (text) {
      const { bucket, name, versionId } = fileInfo;
      const options = option;
      await uploadFileProxyService.saveTextContent(text, bucket, name, versionId, sessionDate, options)
        .then(async (res) => {
          if (res.warning === UploadFileWarningEnum.FileModified) {
            await DialogsService.showSaveConflictDialog(handleSave);
          }
          docViewerModel.setDocModify(false);
          setSessionDate(res.sessionDate);
        });
    }
  };
  const handleEditOpen = async () => {
    openFullscreen();
  };

  const handleClickFullscreen = async () => {
    if (closeFullscreen) {
      if (docModify) {
        const { needCancel, hasChangesSaved } = await DialogsService.showUnsavedChangesDialog(handleSave);
        if (needCancel) {
          closeFullscreen(hasChangesSaved ? editorRef.current?.innerHTML ?? "" : textContent);
        }
      } else {
        closeFullscreen(editorRef.current?.innerHTML ?? "");
      }
    } else {
      openFullscreen();
    }
  };

  return (
    <div className="doc-container">
      <ViewerActionPanel 
        docViewerModel={docViewerModel}
        clickFullscreen={handleClickFullscreen}
        loading={loading}
        loadError={loadError}
        handleSave={handleSave}
        handleEditOpen={handleEditOpen}
      />
      <div className="text-viewer">
        {loading && (
          <div className="text-viewer__loader">
            <UILoader />
          </div>
        )}
        {!loading && (loadError ? (
          <div className="text-viewer__error">При загрузке файла произошла ошибка</div>
        ) : (
          <>
            {isEdit ? (
              <div
                className="text-viewer__text"
                ref={editorRef}
                contentEditable={true}
                onInput={handleChange}
                style={{
                  minHeight: "100%",
                  outline: "none",
                  overflow: "hidden",
                  whiteSpace: "pre-wrap",
                  transform: `scale(${scale})`,
                }}
              />
            ) : (
              <pre className="text-viewer__text" style={{ width: `calc(100% * ${scale})`, transform: `scale(${scale})`, cursor: "default" }}>{textContent}</pre>
            )}
          </>
        ))}  
      </div>
    </div>
  );
};