import { Dispatch, MutableRefObject, SetStateAction } from "react";
import mc from "../../../share/mc";
import { BucketObjectModel } from "../models/bucketObject.model";

export class BucketObjectsLoaderService {
  public listObjects(
    bucketId: string,
    prefix: string,
    param2: boolean,
    param3: string,
    setObjects: Dispatch<SetStateAction<BucketObjectModel[] | null>>,
    loading: MutableRefObject<boolean>
  ) {
    if (loading.current) {
      return;
    }
    loading.current = true;

    setObjects(() => {
      return null;
    });

    const objectsStream = mc.extensions.listObjectsV2WithMetadata(bucketId, prefix, param2, param3);
    objectsStream.on('data', async (chunk: any) => {

      const model = BucketObjectModel.create(chunk);
      if (model) {
        setObjects((prev: BucketObjectModel[] | null) => {
          return [...(prev ?? []), model]
        });
      }
    });
    objectsStream.on('error', (err: any) => {
      loading.current = false;
      console.log("::Chunk Error::", err)
    });
    objectsStream.on('end', () => {
      loading.current = false;
      console.log("::Chunk End::")
    });
  }
}

export const bucketObjectsLoaderService: BucketObjectsLoaderService = new BucketObjectsLoaderService();