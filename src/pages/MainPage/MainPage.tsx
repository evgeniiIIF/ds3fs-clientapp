import { bucketsService } from "@storage/services";
import { FC, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { IconDataNull } from "@consta/icons/IconDataNull";
import { Text } from "@consta/uikit/Text";
import "./MainPage.scss";
import { useNetworkStatus } from "@share/hooks/useNetworkStatus";

export type IMainPageProps = object;

export const MainPage: FC<IMainPageProps> = () => {
  const [buckets, setBuckets] = useState<string[]>([]);

  const { isNetworkConnected } = useNetworkStatus();

  const getBuckets = async () => {
    const buckets = await bucketsService.getBuckets();
    const cachedBuckets = await getCachedBuckets();

    setBuckets(buckets);
  };

  useEffect(() => {
    getBuckets();
  }, []);


  const getCachedData = async (cacheName: string) => {
    const cache = await caches.open(cacheName);

    const requests = await cache.keys();
    const responses = await Promise.all(
      requests.map((request) => cache.match(request))
    );
    const data = await Promise.all(
      responses.map((response) => response?.json())
    );
    return data;
  };

  async function getCachedBuckets() {
    const cache = await caches.open("list-objects-cache");
    const requests = await cache.keys();
    const buckets = new Set();

    requests.forEach((request) => {
      const url = new URL(request.url);
      const pathParts = url.pathname.split("/");
      // Предположим, что имя бакета находится в определенной части пути
      const bucketName = pathParts[5]; // Например, /api/v1/objects/listObjects/{bucketName}/
      if (bucketName) {
        buckets.add(bucketName);
      }
    });

    return Array.from(buckets) as string[];
  }

  const [cachedBuckets, setCachedBuckets] = useState<string[]>([]);
  const [cachedData, setCachedData] = useState<any>(null);

  useEffect(() => {
    const getData = async () => {
      const data = await getCachedData("list-objects-cache");
      // const buckets = await getCachedData("buckets-cache");
      const buckets = await getCachedBuckets();
      setCachedData(data);
      setCachedBuckets(buckets);
    };
    getData();
  }, []);
  console.log(cachedBuckets, cachedData);

  return (
    <>
      <div className="bucket-list">
        {buckets.map((t, i) => {
          return (
            <Link
              className="bucket-list__item"
              to={`b/${t}`}
              key={i}
              style={{ opacity: !cachedBuckets.includes(t) && !isNetworkConnected ? 0.2 : 1 }}
            >
              <div className="bucket-list__item__icon">
                <IconDataNull />
              </div>
              <div className="bucket-list__item__name">
                <Text view="primary" size="m" weight="regular">
                  {t}
                </Text>
              </div>
              <div className="bucket-list__item__info"></div>
            </Link>
          );
        })}
      </div>
    </>
  );
};
