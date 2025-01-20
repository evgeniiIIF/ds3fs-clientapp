import { BucketObjects } from "@storage/components";
import { FC } from "react";

export type IBucketFilesPageProps = object;

export const BucketFilesPage: FC<IBucketFilesPageProps> = () => {
  return (
    <>
      <BucketObjects></BucketObjects>
    </>
  );
};
