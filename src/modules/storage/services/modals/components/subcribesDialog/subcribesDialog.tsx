import { Text } from "@consta/uikit/Text";
import { ModalWindow } from "@share/services/modals/components/modalWindow/ModalWindow";
import { FC, useEffect, useState } from "react";
import "./subcribesDialog.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { getEventsByCategory, getSubscriptionByObjectId } from "@storage/slices/notifications/notifications-slice";
import { NotificationCategories, NotificationChannel, NotificationEvent, Subscription } from "@storage/slices/notifications/notifications-types";
import { addSubscriptionEvent, createSubscription, deleteSubscription, getEvents, getSubscriptions, removeSubscriptionEvent } from "@storage/slices/notifications/notifications-action";
import { TreeItem, TreeTypes } from "@storage/slices/bucketObjects/bucketObjects-types";
import { Switch } from "@consta/uikit/Switch";
import { useBucketName } from "@storage/hooks/useBucket";
import i18next from "i18next";

interface ISubscribesDialogProps {
  object: TreeItem;
  onClose: () => void
}

export const SubscribesDialog: FC<ISubscribesDialogProps> = ({ onClose, object }) => {
  const dispatch = useAppDispatch();
  const bucketName = useBucketName();
  const notificationCategory = object.type === TreeTypes.folder ? NotificationCategories.Folder : NotificationCategories.File;

  const events: NotificationEvent[] = useAppSelector(state => getEventsByCategory(state, notificationCategory));
  const subscription: Subscription | undefined = useAppSelector(state => getSubscriptionByObjectId(state, object.id));

  const [subscribes, setSubscribes] = useState<NotificationEvent[]>([]);

  const getItemLabel = (item: NotificationEvent): string => {
    const translation = item.translations?.find(t => t.language === i18next.language);
    return translation?.title ?? item.name;
  };

  const getItemChecked = (item: NotificationEvent) => subscribes.some(sub => item.id === sub.id);

  const changeHandler = (event: NotificationEvent) => {

    if (subscribes.some(sub => sub.id === event.id)) {
      /* Удаление */
      const newSubscribes = [...subscribes.filter(sub => sub.id !== event.id)];
      setSubscribes(newSubscribes);

      if (!newSubscribes.length && subscription) {
        dispatch(deleteSubscription(subscription.id));
        return;
      }

      const connectEvent = subscription?.events.find(evt => evt.event.id === event.id);
      if (connectEvent && subscription) {
        dispatch(removeSubscriptionEvent({
          subscriptionId: subscription.id,
          eventsId: [connectEvent.id]
        }));
      }
    } else {
      /* Создание */
      setSubscribes([...subscribes, event]);

      if (subscription === undefined) {
        dispatch(createSubscription({
          objectId: object.id,
          name: `${bucketName}/${object.prefix}`,
          events: [event],
          category: object.type === TreeTypes.folder ? NotificationCategories.Folder : NotificationCategories.File
        }));
        return;
      }

      dispatch(addSubscriptionEvent({
        subscriptionId: subscription.id,
        events: [{
          eventId: event.id,
          channel: NotificationChannel.Push
        }]
      }));
    }
  };

  useEffect(() => {
    dispatch(getEvents());
    dispatch(getSubscriptions());
  }, [dispatch]);

  useEffect(() => {
    if (!subscription) return;
    setSubscribes([...subscription.events.map(sub => sub.event)]);
  }, [subscription]);

  return (
    <ModalWindow onClose={() => onClose()}>
      <div className="subscribes">
        <Text view="normal" size="xl" className="subscribes__title">Подписка на события {object?.type === TreeTypes.folder ? "папки" : "файла"}</Text>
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