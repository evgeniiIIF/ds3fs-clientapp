import { FC } from "react";
import "./ShowSaveConflictDialog.scss";
import { UIButton } from "@UIKit";
import { IconDocAdd } from "@consta/icons/IconDocAdd";
import { IconSave } from "@consta/icons/IconSave";
import { IconClose } from "@consta/icons/IconClose";
import { UplaodFileOptionsEnum } from "@storage/services";
import { ModalWindow } from "../../../../../../common/dialogs/modalWindow/ModalWindow";
import { ISaveConflictDialogProps } from "../../storageDialogTypes";

export const ShowSaveConflictDialog: FC<ISaveConflictDialogProps> = ({ onSave, resolve }) => {
  const handleSave = (value: UplaodFileOptionsEnum) => {
    onSave(value);
    resolve();
  };

  return (
    <ModalWindow>
      <div className="save-conflict-dialog">
        <span className="save-conflict-dialog__title">Версия файла была изменена, перезаписать?</span>
        <div className="save-conflict-dialog__content">
          <span className="save-conflict-dialog__content-title">Нажмите кнопку:</span>
          <ul  className="save-conflict-dialog__button-descriptions">
            <li><b>“Перезаписать”</b> для перезаписи изменений в редактируемую версию</li>
            <li><b>“Сохранить новую”</b> для сохранения изменений в новой версии</li>
            <li><b>“Отменить”</b> что бы не сохранять изменения</li>
          </ul>
        </div>
        <div className="save-conflict-dialog__footer">
          <div className="save-conflict-dialog__btn-group">
            <UIButton
              className="save-conflict-dialog__save-new-btn"
              label={"Сохранить новую"}
              onClick={() => handleSave(UplaodFileOptionsEnum.NewVersion)}
              customVariant="green"
              iconLeft={IconDocAdd}
            />
          </div>
          <div className="save-conflict-dialog__btn-group">
            <UIButton
              label={"Перезаписать"}
              onClick={() => handleSave(UplaodFileOptionsEnum.Rewrite)}
              customVariant="green"
              iconLeft={IconSave}
            />
            <UIButton
              label={"Отменить"}
              onClick={() => resolve()}
              iconLeft={IconClose}
            />
          </div>
        </div>
      </div>
    </ModalWindow>
  );
};