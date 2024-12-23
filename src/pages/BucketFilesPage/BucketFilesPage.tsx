import { BucketObjects } from "@modules/components";
import { FC } from "react";

export type IBucketFilesPageProps = object;

export const BucketFilesPage: FC<IBucketFilesPageProps> = () => {
  return (
    <>
      <BucketObjects></BucketObjects>
    </>
  );
};
