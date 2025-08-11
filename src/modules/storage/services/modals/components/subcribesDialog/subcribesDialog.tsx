import { Text } from "@consta/uikit/Text";
import { ModalWindow } from "@share/services/modals/components/modalWindow/ModalWindow";
import { FC, useEffect, useState } from "react";
import "./subcribesDialog.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { getEventsByCategory, getSubscriptionByObjectId } from "@storage/slices/notifications/notifications-slice";
import { NotificationCategory, NotificationEvent, Subscription } from "@storage/slices/notifications/notifications-types";
import { createSubscriptions, getEvents, getSubscriptions } from "@storage/slices/notifications/notifications-action";
import { TreeItem } from "@storage/slices/bucketObjects/bucketObjects-types";
import { Switch } from "@consta/uikit/Switch";

interface ISubscribesDialogProps {
  object: TreeItem;
  onClose: () => void
}

export const SubscribesDialog: FC<ISubscribesDialogProps> = ({ onClose, object }) => {
  const dispatch = useAppDispatch();

  const events: NotificationEvent[] = useAppSelector(state => getEventsByCategory(state, NotificationCategory.Folder));
  const subscription: Subscription = useAppSelector(state => getSubscriptionByObjectId(state, object.id));

  const [subscribes, setSubscribes] = useState<NotificationEvent[]>([]);

  const getItemLabel = (item: NotificationEvent) => {
    if (!item.translations || !item.translations.length) return item.name;
    return item.translations[0].title;
  };

  const getItemChecked = (item: NotificationEvent) => subscribes.some(sub => item.id === sub.id);

  const changeHandler = (event: NotificationEvent) => {
    if (subscribes.some(sub => sub.id === event.id)) {
      setSubscribes([...subscribes.filter(sub => sub.id !== event.id)]);
    } else {
      setSubscribes([
        ...subscribes,
        event
      ]);
      dispatch(createSubscriptions({ objectId: object.id, name: object.prefix, events: [event] }));
    }
  };

  useEffect(() => {
    dispatch(getEvents());
    dispatch(getSubscriptions());
  }, [dispatch]);

  useEffect(() => {
    setSubscribes([...subscription.events.map(sub => sub.event)]);
  }, [subscription]);

  return (
    <ModalWindow onClose={() => onClose()}>
      <div className="subscribes">
        <Text view="normal" size="xl" className="subscribes__title">Подписка на события папки</Text>
        <div className="subscribes__switch-group">
          {events.map((event, key) => (
            <Switch
              key={key}
              label={getItemLabel(event)}
              checked={getItemChecked(event)}
              onChange={() => changeHandler(event)}
              size="s"
            />
          ))}
        </div>
      </div>
    </ModalWindow>
  );
};