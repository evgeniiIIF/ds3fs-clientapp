import React, { Dispatch, SetStateAction, useCallback, useEffect, useRef, useState } from "react";
import { UILoader } from "@UIKit";
import { BucketFileInfo } from "@storage/models";
import { UplaodFileOptionsEnum, UploadFileWarningEnum, uploadFileProxyService } from "@storage/services";
import { mediaProxyService } from "@storage/services/mediaProxy.service";
import "./TextViewer.scss";
import { DialogsService } from "@common/dialogs/dialogs.service";
import { DocViewerModel, DocViewerType } from "@storage/models/docViewer.model";
import { useObservable } from "@share/hooks";
import { ViewerActionPanel } from "../ViewerActionPanel/ViewerActionPanel";

interface TextViewerProps {
  previewUrl: string;
  fileInfo: BucketFileInfo;
  mimeType: string;
  docViewerModel: DocViewerModel;
  content?: string;
  setContent: Dispatch<SetStateAction<string | undefined>>;
  initialTextContent?: string
  closeFullscreen?: (text: string) => void;
}

export const TextViewer: React.FC<TextViewerProps> = ({
  previewUrl,
  fileInfo,
  mimeType,
  docViewerModel,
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

  const openFullscreen = async () => {
    await DialogsService.showDocFullscreenDialog(
      previewUrl,
      fileInfo,
      mimeType,
      docViewerModel,
      content,
      setContent
    );
  };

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

  const handleChange = () => {
    if (editorRef.current) {
      docViewerModel.setDocModify(editorRef.current.innerHTML !== content);
      editorRef.current.style.height = "auto";
      editorRef.current.style.height = `${editorRef.current.scrollHeight}px`;
      setContent(editorRef.current.innerHTML);
    }
  };

  const handleSave = useCallback(async (option: UplaodFileOptionsEnum) => {
    if (editorRef.current && content) {
      const { bucket, fullName, versionId } = fileInfo;
      const options = option;

      setLoading(true);
      await uploadFileProxyService.saveTextContent(content, bucket, fullName, versionId, sessionDate, options)
        .then(async (res) => {
          if (res.warning === UploadFileWarningEnum.FileModified) {
            await DialogsService.showSaveConflictDialog(handleSave);
          }
          setLoading(false);
          docViewerModel.setIsEdit(false);
          docViewerModel.setDocModify(false);
          docViewerModel.setInitialContent(content);
          setSessionDate(res.sessionDate);
        });
    }
  }, [content, docViewerModel, fileInfo, sessionDate]);

  const handleIsEdit = async () => {
    if (isEdit) {
      if (docModify) {
        const { needCancel } = await DialogsService.showUnsavedChangesDialog(handleSave);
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
    docViewerModel.setDocName(fileInfo.fullName);
  }, [isEdit, docViewerModel, fileInfo.fullName]);

  useEffect(() => {
    if (!content) {
      setLoading(true);
      loadingTextContent();
    }
  }, [previewUrl, loadingTextContent, content]);

  useEffect(() => {
    if (editorRef.current && content && editorRef.current.innerHTML !== content && isEdit) {
      editorRef.current.innerHTML = content;
      editorRef.current.style.height = "auto";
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