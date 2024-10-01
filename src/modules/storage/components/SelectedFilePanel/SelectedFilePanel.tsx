import { MDBSpinner } from "mdb-react-ui-kit";
import { useObservable } from "../../../../share/hooks/observable.hook";
import { BucketFileInfo } from "../../models/bucketObject.model";
import { objectsExplorerService } from "../../services/objectsExplorer.service";
import FileInfoControl from './FileInfoControl/FileInfoControl';
import './SelectedFilePanel.scss'
import { settingsService } from "../../../../share/services/settings.service";

const SelectedFilePanel = () => {
  const selectedFile = useObservable<BucketFileInfo | undefined>(objectsExplorerService.selectedFile);
  const fileIsLoading = useObservable<boolean>(objectsExplorerService.fileIsLoading);

  const clearInfo = () => {
    objectsExplorerService.clearFileSelection();
  }

  const panelIsOpen = fileIsLoading || !!selectedFile;

  return (
    <div className={`mi-side-bar ${panelIsOpen ? 'bar-open' : ''}`}>
      {selectedFile && <FileInfoControl onClose={clearInfo} fileInfo={selectedFile}></FileInfoControl>}
      {fileIsLoading && <MDBSpinner color={settingsService.isLight ? 'dark' : 'light'}></MDBSpinner>}
    </div>
  )
}

export default SelectedFilePanel