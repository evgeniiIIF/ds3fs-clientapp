import { SimpleTreeView, TreeItem } from '@mui/x-tree-view';
import { FC, useState, useEffect } from 'react';
import { S3Client, ListBucketsCommand, ListObjectsCommand, ListObjectsCommandOutput } from '@aws-sdk/client-s3'; 

export interface IBucketExplorerProps {}

export const BucketExplorer: FC<IBucketExplorerProps> = () => {
  
  const [objects, setObjects] = useState<Required<ListObjectsCommandOutput>["Contents"]>([]);
  const [buckets, setBuckets] = useState<string[]>([]);

  useEffect(() => {
    (async () => {      
      try {
        const client = new S3Client({
          region: "REGION",
          endpoint: 'http://localhost:9000',
          credentials: {
            accessKeyId: 'k1RTINTdYtaC5rHZ',
            secretAccessKey: '14yGhnrcfiefBaQbga55pkNBMvU5StSO'
            //accessKeyId: 'C3HVHGBXznYRsB8F',
            //secretAccessKey: 'M4yA6HehyajQGWtYk4tD7t76DIfNhGTq',
          }});
      
        const input = {
          MaxBuckets: Number("int"),
          ContinuationToken: "STRING_VALUE",
        };
      
        const command = new ListBucketsCommand(input);
        const response = await client.send(command);
        console.log(response.Buckets);
        
        setBuckets((response.Buckets ?? []).filter(t => !!t.Name).map(t => t.Name ?? ""));

        const objCommand = new ListObjectsCommand({ Bucket: "firstbucket", Delimiter: "|",
        EncodingType: "url",
        Marker: "M",
        Prefix: "P_",
        RequestPayer: "requester",
        ExpectedBucketOwner: "firstbucket"});

        const objResponse = await client.send(objCommand);//.then(({ Contents }) => setObjects(Contents || []));
        console.log(objResponse);
      } catch (e) {
        alert(e);
      }
    })();
  }, []);

  return <>
    <div style={{margin: '4px', fontWeight: 'bold'}}>
      Проводник
    </div>
    <div style={{width: '400px'}}>
      <SimpleTreeView>
        <TreeItem itemId="grid" label="Data Grid">
          <TreeItem itemId="grid-community" label="@mui/x-data-grid" />
          <TreeItem itemId="grid-pro" label="@mui/x-data-grid-pro" />
          <TreeItem itemId="grid-premium" label="@mui/x-data-grid-premium" />
        </TreeItem>
        <TreeItem itemId="pickers" label="Date and Time Pickers">
          <TreeItem itemId="pickers-community" label="@mui/x-date-pickers" />
          <TreeItem itemId="pickers-pro" label="@mui/x-date-pickers-pro" />
        </TreeItem>
        <TreeItem itemId="charts" label="Charts">
          <TreeItem itemId="charts-community" label="@mui/x-charts" />
        </TreeItem>
        <TreeItem itemId="tree-view" label="Tree View">
          <TreeItem itemId="tree-view-community" label="@mui/x-tree-view" />
        </TreeItem>        
      </SimpleTreeView>
      <div style={{marginTop: '20px'}}>
        Бакеты:
        {buckets.map((t, i) => {
          return (
            <div key={i} style={{fontWeight: 'bold', fontSize: '20px'}}>{t}</div>
          )
        })}
      </div>
    </div>
  </>
};
