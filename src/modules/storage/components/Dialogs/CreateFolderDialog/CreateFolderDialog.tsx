import { FC, useCallback, useState } from 'react';
import {
  MDBBtn,
  MDBInput,
  MDBModal,
  MDBModalBody,
  MDBModalContent,
  MDBModalDialog,
  MDBModalFooter,
  MDBModalHeader,
  MDBModalTitle
} from 'mdb-react-ui-kit';
import './CreateFolderDialog.css';

export interface ICreateFolderDialogProps {
  parent: string;
  isOpen: boolean;
  onClose(folderName: string): void;
}

const CreateFolderDialogCore: FC<ICreateFolderDialogProps> = ({ parent, onClose }) => {
  const [folderName, setFolderName] = useState<string>('');

  const close = useCallback(() => {
    onClose("");
  }, [onClose]);

  const create = () => {
    if (folderName) {
      onClose(folderName);
    }
  }

  return (
    <>
      <MDBModal open={true} onClose={() => close()} tabIndex='-1'>
        <MDBModalDialog centered={true}>
          <MDBModalContent>
            <MDBModalHeader>
              <MDBModalTitle>Создание новой папки</MDBModalTitle>
              <MDBBtn className='btn-close' color='none' onClick={close}></MDBBtn>
            </MDBModalHeader>
            <MDBModalBody>
              <div>Родительская папка: {parent}</div> 
              <div style={{ marginTop: '1rem' }}>
                <MDBInput size="lg" label="Название" id="folderName" type="text" value={folderName} onChange={(e) => setFolderName(e.target.value)} />
              </div>
            </MDBModalBody>
            <MDBModalFooter>
              <MDBBtn color='secondary' onClick={() => setFolderName('')}>
                Очистить
              </MDBBtn>
              <MDBBtn onClick={create} disabled={!folderName}>
                Создать
              </MDBBtn>
            </MDBModalFooter>
          </MDBModalContent>
        </MDBModalDialog>
      </MDBModal>
    </>
  )
}

const CreateFolderDialog: FC<ICreateFolderDialogProps> = (props) => {
  return (
    <>
      {props.isOpen && <CreateFolderDialogCore {...props} />}
    </>
  );
}

export default CreateFolderDialog; 