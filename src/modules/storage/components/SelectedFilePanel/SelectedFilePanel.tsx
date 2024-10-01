import { MDBSpinner } from "mdb-react-ui-kit";
import { useObservable } from "../../../../share/hooks/observable.hook";
import { ExplorerFileContent, objectsExplorerService } from "../../services/objectsExplorer.service";
import FileInfoControl from './FileInfoControl/FileInfoControl';
import { settingsService } from "../../../../share/services/settings.service";
import './SelectedFilePanel.scss'

const SelectedFilePanel = () => {
  const file = useObservable<ExplorerFileContent | undefined>(objectsExplorerService.selectedSingleFile);
  const fileIsLoading = useObservable<boolean>(objectsExplorerService.fileIsLoading);

  const clearInfo = () => {
    objectsExplorerService.clearSingleFileSelection();
  }

  const panelIsOpen = !!file;

  return (
    <div className={`mi-side-bar ${panelIsOpen ? 'bar-open' : ''}`}>
      {file?.fileInfo && <FileInfoControl onClose={clearInfo} fileInfo={file.fileInfo}></FileInfoControl>}
      {fileIsLoading && <MDBSpinner color={settingsService.isLight ? 'dark' : 'light'}></MDBSpinner>}
    </div>
  )
}

export default SelectedFilePanel