import React, { Dispatch, SetStateAction, useEffect, useRef, useState } from "react";
import { UILoader } from "@UIKit";
import { BucketFileInfo } from "@storage/models";
import { UplaodFileOptionsEnum, UploadFileWarningEnum, uploadFileProxyService } from "@storage/services";
import { mediaProxyService } from "@storage/services/mediaProxy.service";
import "./TextViewer.scss";
import { DialogsService } from "@common/dialogs/dialogs.service";
import { DocViewerModel, DocViewerType } from "@storage/models/docViewer.model";
import { ViewerActionPanel } from "../ViewerActionPanel/ViewerActionPanel";

interface TextViewerProps {
  previewUrl: string;
  fileInfo: BucketFileInfo;
  mimeType: string;
  docViewerModel: DocViewerModel;
  scale: number;
  isEdit: boolean;
  docModify: boolean;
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
  scale,
  isEdit,
  docModify,
  content,
  setContent,
  closeFullscreen,
}) => {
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
      scale,
      isEdit,
      docModify,
      content,
      setContent
    );
  };

  useEffect(() => {
    docViewerModel.setVisibleActionsComponents(closeFullscreen ? DocViewerType.txtEdit : DocViewerType.txt);
    docViewerModel.setDocName(fileInfo.fullName);
  }, []);

  const loadingTextContent = async () => {
    await mediaProxyService.getTextContent(previewUrl)
      .then((data) => {
        setContent(data);
        setLoading(false);
      })
      .catch(() => {
        setLoadError(true);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (!content) {
      setLoading(true);
      loadingTextContent();
    }

  }, [previewUrl]);

  useEffect(() => {
    if (editorRef.current && content) {
      editorRef.current.innerHTML = content;
      editorRef.current.style.height = "auto";
      editorRef.current.style.height = `${editorRef.current.scrollHeight}px`;
    }
  }, [content, editorRef, isEdit]);

  const handleChange = () => {
    if (editorRef.current) {
      docViewerModel.setDocModify(editorRef.current.innerHTML !== content);
      editorRef.current.style.height = "auto";
      editorRef.current.style.height = `${editorRef.current.scrollHeight}px`;
      setContent(editorRef.current.innerHTML);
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
  const handleIsEdit = async () => {
    docViewerModel.setIsEdit(!isEdit);
  };

  const handleClickFullscreen = async () => {
    if (closeFullscreen) {
      if (docModify) {
        const { needCancel, hasChangesSaved } = await DialogsService.showUnsavedChangesDialog(handleSave);
        if (needCancel && content) {
          closeFullscreen(hasChangesSaved ? editorRef.current?.innerHTML ?? "" : content);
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