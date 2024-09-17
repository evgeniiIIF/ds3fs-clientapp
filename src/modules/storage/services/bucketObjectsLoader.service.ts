import { Dispatch, MutableRefObject, SetStateAction } from "react";
import mc from "../../../share/mc";

export class BucketObjectsLoaderService {
  public listObjects(
    bucketId: string,
    param1: string,
    param2: boolean,
    param3: string,
    setObjects: Dispatch<SetStateAction<string[]>>,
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

      const {name: objectName} = chunk
      // const presignedUrl = await mc.presignedGetObject(bucket, objectName, 24 * 60 * 60)
      setObjects((prev: string[]) => {
        return [...prev, objectName]
      })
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