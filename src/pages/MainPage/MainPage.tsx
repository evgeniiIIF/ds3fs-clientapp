import { FC, useEffect } from "react";
import { Link } from "react-router";
import { IconDataNull } from "@consta/icons/IconDataNull";
import { Text } from "@consta/uikit/Text";
import "./MainPage.scss";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { loadBuckets } from "@storage/slices/buckets/bucket-action";
import { bucketsService } from "@storage/services";

export type IMainPageProps = object;

export const MainPage: FC<IMainPageProps> = () => {
  const dispatch = useAppDispatch();
  const buckets = useAppSelector(state => state.buckets.items);

  useEffect(() => {
    dispatch(loadBuckets(bucketsService));
  }, [dispatch]);

  return (
    <>
      <div className="bucket-list">
        {buckets.map((t, i) => {
          return (
            <Link className="bucket-list__item" to={`b/${t.name}`} key={i}>
              <div className="bucket-list__item__icon">
                <IconDataNull />
                <div className="bucket-list__item__ver">
                  {t.isVersioning && <Text view="primary" size="xs">ver.</Text>}
                </div>
              </div>
              <div className="bucket-list__item__name">
                <Text view="primary" size="m">{t.name}</Text>
              </div>
              <div className="bucket-list__item__info">
                <Text view="primary" size="xs" lineHeight="l">{t.creationDate ? new Date(t.creationDate).toLocaleDateString() : ""}</Text>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
};
