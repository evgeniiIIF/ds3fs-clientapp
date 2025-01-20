import { useParams } from "react-router";

export function useBucketName() {
  const { bucketId = "" } = useParams();
  return bucketId;
}