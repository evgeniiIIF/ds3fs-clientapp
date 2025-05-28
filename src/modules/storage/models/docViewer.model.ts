import { Observable } from "@share/hooks";

export interface IVisibleActionsComponents {
  edit: boolean,
  scale: boolean,
  pages: boolean,
  save: boolean,
  saveNewVersion: boolean,
  preview: boolean,
  docName: boolean,
  fullscreen: boolean
}

const initialVisibleActionsComponents: IVisibleActionsComponents = {
  edit: false,
  scale: false,
  pages: false,
  save: false,
  saveNewVersion: false,
  preview: false,
  docName: false,
  fullscreen: false
};

export enum DocViewerType {
  pdf = "pdf",
  pdfFullscreen = "pdfFullscreen",
  txt = "txt",
  txtEdit = "txtEdit"
}

export class DocViewerModel {
  public isEdit = new Observable<boolean>(false);
  public scale = new Observable<number>(1);
  public numPages = new Observable<number>(0);
  public visiblePage = new Observable<number>(1);
  public docModify = new Observable<boolean>(false);
  public docName = new Observable<string>("");
  public initialContent = new Observable<string | undefined>(undefined);
  public isFullscreen = new Observable<boolean>(false);

  public visibleActions = new Observable<IVisibleActionsComponents>(initialVisibleActionsComponents);

  public setVisibleActionsComponents = (type: DocViewerType) => {
    switch (type) {
      case DocViewerType.pdf:
        this.visibleActions.set({
          ...initialVisibleActionsComponents,
          scale: true,
          pages: true,
          preview: true,
          fullscreen: true
        });
        break;
      case DocViewerType.pdfFullscreen:
        this.setIsFullscreen(true);
        this.visibleActions.set({
          ...initialVisibleActionsComponents,
          scale: true,
          pages: true,
          preview: true,
          docName: true,
          fullscreen: true
        });
        break;
      case DocViewerType.txt:
        this.visibleActions.set({
          ...initialVisibleActionsComponents,
          edit: true,
          scale: true,
          docName: true,
        });
        break;
      case DocViewerType.txtEdit:
        this.setIsFullscreen(true);
        this.setIsEdit(true);
        this.visibleActions.set({
          ...initialVisibleActionsComponents,
          scale: true,
          save: true,
          saveNewVersion: true,
          docName: true,
          fullscreen: true
        });
        break;
    }
  };

  public setIsEdit = (value: boolean) => {
    this.isEdit.set(value);
  };

  public setScale = (value: number) => {
    this.scale.set(value);
  };

  public setNumPages = (value: number) => {
    this.numPages.set(value);
  };

  public setVisiblePage = (value: number) => {
    this.visiblePage.set(value);
  };

  public setDocModify = (value: boolean) => {
    this.docModify.set(value);
  };

  public setDocName = (value: string) => {
    this.docName.set(value);
  };

  public setIsFullscreen = (value: boolean) => {
    this.isFullscreen.set(value);
  };

  public setInitialContent = (value: string | undefined) => {
    this.initialContent.set(value);
  };
};
