import { bucketsService } from "@storage/services";
import { FC, useState, useEffect } from "react";
import { Link } from "react-router";
import { IconDataNull } from "@consta/icons/IconDataNull";
import { Text } from "@consta/uikit/Text";
import { Bucket } from "@storage/models/bucket.model";
import "./MainPage.scss";

export type IMainPageProps = object;

export const MainPage: FC<IMainPageProps> = () => {
  const [buckets, setBuckets] = useState<Bucket[]>([]);

  const getBuckets = async () => {
    const buckets = await bucketsService.getBuckets();
    setBuckets(buckets);
  };

  useEffect(() => {
    getBuckets();
  }, []);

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
