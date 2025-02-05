import { bucketsService } from "@storage/services";
import { FC, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { IconDataNull } from "@consta/icons/IconDataNull";
import { Text } from "@consta/uikit/Text";
import "./MainPage.scss";

export type IMainPageProps = object;

export const MainPage: FC<IMainPageProps> = () => {
  const [buckets, setBuckets] = useState<string[]>([]);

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
            <Link className="bucket-list__item" to={`b/${t}`} key={i}>
              <div className="bucket-list__item__icon">
                <IconDataNull />
              </div>
              <div className="bucket-list__item__name">
                <Text view="primary" size="m" weight="regular">{t}</Text>
              </div>
              <div className="bucket-list__item__info"></div>
            </Link>
          )
        })}
      </div>
    </>
  );
};
