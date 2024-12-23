import { BucketsNavigationControl } from "@modules/components";
import { bucketsService } from "@modules/services";
import { FC, useState, useEffect } from "react";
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
      Бакеты:
      {buckets.map((t, i) => {
        return (
          <div
            key={i}
            style={{ fontWeight: "bold", fontSize: "20px", cursor: "pointer" }}
          >
            {t}
          </div>
        );
      })}
      <div>
        <hr></hr>
        <div>
          Навигация по бакетам (переход на страницу с конкретным бакетом по
          идентификатору):
        </div>
        <BucketsNavigationControl buckets={buckets}></BucketsNavigationControl>
      </div>
    </>
  );
};
