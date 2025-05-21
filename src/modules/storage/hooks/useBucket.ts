import { useRef } from "react";
import { useParams } from "react-router";

export function useBucketName() {
  const { bucketId = "" } = useParams();
  return bucketId;
}

export function useBucketNameRef() {
  const { bucketId = "" } = useParams();
  const ref = useRef<string>(bucketId);

  return ref;
}