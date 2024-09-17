import { Dispatch, MutableRefObject, SetStateAction } from "react";
import mc from "../../../share/mc";
import { BucketObjectModel } from "../models/bucketObject.model";

export class BucketObjectsLoaderService {
  public listObjects(
    bucketId: string,
    param1: string,
    param2: boolean,
    param3: string,
    setObjects: Dispatch<SetStateAction<BucketObjectModel[]>>,
    loading: MutableRefObject<boolean>
  ) {
    if (loading.current) {
      return;
    }
    loading.current = true;

    setObjects(() => {
      return [];
    });

    const objectsStream = mc.extensions.listObjectsV2WithMetadata(bucketId, param1, param2, param3);
    objectsStream.on('data', async (chunk: any) => {

      const model = BucketObjectModel.create(chunk);
      if (model) {
        setObjects((prev: BucketObjectModel[]) => {
          return [...prev, model]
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