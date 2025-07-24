import { FC } from "react";
import "./UnsavedChangesDialog.scss";
import { UIButton } from "@UIKit";
import { ModalWindow } from "@share/services/modals/components/modalWindow/ModalWindow";
import { IconDocAdd } from "@consta/icons/IconDocAdd";
import { IconSave } from "@consta/icons/IconSave";
import { IconClose } from "@consta/icons/IconClose";
import { UplaodFileOptionsEnum } from "@storage/services";
import { IUnsavedChangesDialogProps } from "../../storageModalTypes";

export const UnsavedChangesDialog: FC<IUnsavedChangesDialogProps> = ({ onSave, resolve }) => {
  const handleSave = (value: UplaodFileOptionsEnum) => {
    onSave(value);
    resolve({ needCancel: true, hasChangesSaved: true });
  };

  return (
    <ModalWindow onClose={() => resolve({ needCancel: false, hasChangesSaved: false })}>
      <div className="unsaved-changes-dialog">
        <span className="unsaved-changes-dialog__title">Сохранить изменения?</span>
        <div className="unsaved-changes-dialog__content">
          <span className="unsaved-changes-dialog__content-title">Изменения не сохранены!  Нажмите кнопку:</span>
          <ul  className="unsaved-changes-dialog__button-descriptions">
            <li><b>“Сохранить”</b> для сохранения изменений в редактируемом файле</li>
            <li><b>“Сохранить новую”</b> для сохранения изменений в новой версии</li>
            <li><b>“Отменить”</b> что бы не сохранять изменения</li>
          </ul>
        </div>
        <div className="unsaved-changes-dialog__footer">
          <div className="unsaved-changes-dialog__btn-group">
            <UIButton
              className="unsaved-changes-dialog__save-new-btn"
              label={"Сохранить новую"}
              onClick={() => handleSave(UplaodFileOptionsEnum.NewVersion)}
              customVariant="green"
              iconLeft={IconDocAdd}
            />
          </div>
          <div className="unsaved-changes-dialog__btn-group">
            <UIButton
              label={"Перезаписать"}
              onClick={() => handleSave(UplaodFileOptionsEnum.Rewrite)}
              customVariant="green"
              iconLeft={IconSave}
            />
            <UIButton
              label={"Отменить"}
              onClick={() => resolve({ needCancel: true, hasChangesSaved: false })}
              iconLeft={IconClose}
            />
          </div>
        </div>
      </div>
    </ModalWindow>
  );
};