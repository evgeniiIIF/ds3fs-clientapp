import React, { Dispatch, FormEvent, SetStateAction, useCallback, useEffect, useRef, useState } from "react";
import { UILoader } from "@UIKit";
import { BucketFileInfo } from "@storage/models";
import { UplaodFileOptionsEnum, UploadFileWarningEnum, uploadFileProxyService } from "@storage/services";
import { mediaProxyService } from "@storage/services/mediaProxy.service";
import "./TextViewer.scss";
import { DocViewerModel, DocViewerType } from "@storage/models/docViewer.model";
import { useObservable } from "@share/hooks";
import { ViewerActionPanel } from "../ViewerActionPanel/ViewerActionPanel";

interface TextViewerProps {
  previewUrl: string;
  fileInfo: BucketFileInfo;
  docViewerModel: DocViewerModel;
  openFullscreen: () => Promise<void>;
  showSaveConflictDialog: (handleSave: (option: UplaodFileOptionsEnum) => Promise<void>) => Promise<void>;
  showUnsavedChangesDialog: (handleSave: (option: UplaodFileOptionsEnum) => Promise<void>) => Promise<boolean>
  content?: string;
  setContent: Dispatch<SetStateAction<string | undefined>>;
  initialTextContent?: string
  closeFullscreen?: (text: string) => void;
}

export const TextViewer: React.FC<TextViewerProps> = ({
  previewUrl,
  fileInfo,
  docViewerModel,
  showSaveConflictDialog,
  showUnsavedChangesDialog,
  openFullscreen,
  content,
  setContent,
  closeFullscreen,
}) => {
  const scale = useObservable(docViewerModel.scale);
  const isEdit = useObservable(docViewerModel.isEdit);
  const docModify = useObservable(docViewerModel.docModify);
  const initialContent = useObservable(docViewerModel.initialContent);

  const [loading, setLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [sessionDate, setSessionDate] = useState<string>(
    new Date().toISOString().replace("Z", "+00:00")
  );
  const editorRef = useRef<HTMLDivElement>(null);

  const loadingTextContent = useCallback(async () => {
    await mediaProxyService.getTextContent(previewUrl)
      .then((data) => {
        docViewerModel.setInitialContent(data);
        setContent(data);
        setLoading(false);
      })
      .catch(() => {
        setLoadError(true);
        setLoading(false);
      });
  }, [previewUrl, setContent, docViewerModel]);

  const handleChange = (e: FormEvent<HTMLDivElement>) => {
    const { innerText } = (e.target as HTMLDivElement);
    if (editorRef.current) {
      docViewerModel.setDocModify(innerText !== content);
      editorRef.current.style.height = `${editorRef.current.scrollHeight}px`;
      setContent(innerText);
    }
  };

  const handleSave = useCallback(async (option: UplaodFileOptionsEnum) => {
    if (editorRef.current && content) {
      const { bucket, prefix, fileVersionId } = fileInfo;
      const options = option;

      setLoading(true);
      await uploadFileProxyService.saveTextContent(content, bucket, prefix, fileVersionId, sessionDate, options)
        .then(async (res) => {
          if (res.warning === UploadFileWarningEnum.FileModified) {
            showSaveConflictDialog(handleSave);
          }
          setLoading(false);
          docViewerModel.setIsEdit(false);
          docViewerModel.setDocModify(false);
          docViewerModel.setInitialContent(content);
          setSessionDate(res.sessionDate);
        });
    }
  }, [content, docViewerModel, fileInfo, sessionDate, showSaveConflictDialog]);

  const handleIsEdit = async () => {
    if (isEdit) {
      if (docModify) {
        const needCancel = await showUnsavedChangesDialog(handleSave);
        if (needCancel) {
          setContent(initialContent);
        }
        docViewerModel.setIsEdit(false);
        docViewerModel.setDocModify(false);
      } else {
        docViewerModel.setIsEdit(false);
      }
    } else {
      docViewerModel.setIsEdit(true);
    }
  };

  const handleClickFullscreen = async () => {
    if (closeFullscreen) {
      closeFullscreen(content ?? "");
    } else {
      openFullscreen();
    }
  };

  useEffect(() => {
    docViewerModel.setVisibleActionsComponents(DocViewerType.txt);
    docViewerModel.setDocName(fileInfo.prefix);
  }, [isEdit, docViewerModel, fileInfo.prefix]);

  useEffect(() => {
    if (!content) {
      setLoading(true);
      loadingTextContent();
    }
  }, [previewUrl, loadingTextContent, content]);

  useEffect(() => {
    if (editorRef.current && content && editorRef.current.innerText !== content && isEdit) {
      editorRef.current.innerText = content;
      editorRef.current.style.height = `${editorRef.current.scrollHeight}px`;
    }
  }, [content, editorRef, isEdit]);

  useEffect(() => {
    const keyDownHandler = (e: KeyboardEvent) => {
      if (e.ctrlKey === true && e.code === "KeyS") {
        e.preventDefault();
        handleSave(UplaodFileOptionsEnum.None);
      }
    };

    if (isEdit) {
      window.addEventListener("keydown", keyDownHandler);
    } else {
      window.removeEventListener("keydown", keyDownHandler);
    }

    return () => {
      window.removeEventListener("keydown", keyDownHandler);
    };
  }, [isEdit, handleSave]);
  return (
    <div className="doc-container">
      <ViewerActionPanel
        docViewerModel={docViewerModel}
        clickFullscreen={handleClickFullscreen}
        loading={loading}
        loadError={loadError}
        handleSave={handleSave}
        handleEditOpen={handleIsEdit}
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
              <pre className="text-viewer__text" style={{ width: `calc(100% * ${scale})`, transform: `scale(${scale})`, cursor: "default" }}>{content}</pre>
            )}
          </>
        ))}
      </div>
    </div>
  );
};