import { Text } from "@consta/uikit/Text";
import { ModalWindow } from "@share/services/modals/components/modalWindow/ModalWindow";
import { FC, useEffect, useState } from "react";
import { SwitchGroup } from "@consta/uikit/SwitchGroup";
import "./subcribesDialog.scss";
import { ISubscribesDialogProps } from "../../storageModalTypes";

interface Item {
  name: string;
  disabled?: boolean
}

export const SubscribesDialog: FC<ISubscribesDialogProps> = ({ resolve, events }) => {
  const [subscribes, setSubscribes] = useState<Item[] | null>(null);

  useEffect(() => {
    console.log(events);
  }, [events]);

  const items: Item[] = [
    { name: "Добавление файлов в папку", disabled: false },
    { name: "Редактирование файлов в папке", disabled: false },
    { name: "Добавление новых версий файлов", disabled: false },
    { name: "Добавление тегов", disabled: false },
    { name: "Скачивание файлов", disabled: false },
    { name: "Перемещение папки ", disabled: false },
  ];

  return (
    <ModalWindow onClose={() => resolve()}>
      <div className="subscribes">
        <Text view="normal" size="xl" className="subscribes__title">Подписка на события папки</Text>
        <SwitchGroup
          value={subscribes}
          items={items}
          getItemLabel={(item) => item.name}
          onChange={setSubscribes}
          name="subscribes"
          size="s"
        />
      </div>
    </ModalWindow>
  );
};