import { SimpleTreeView, TreeItem } from '@mui/x-tree-view';
import { FC, useState, useEffect } from 'react';
import { S3Client, ListBucketsCommand, ListObjectsCommand, ListObjectsCommandOutput } from '@aws-sdk/client-s3'; 

export interface IBucketExplorerProps {}

export const BucketExplorer: FC<IBucketExplorerProps> = () => {
  
  const [objects, setObjects] = useState<Required<ListObjectsCommandOutput>["Contents"]>([]);

  useEffect(() => {
    (async () => {      
      try {
        const client = new S3Client({    
          region: "REGION",
          endpoint: 'http://localhost:9000',
          credentials: {
            accessKeyId: 'k1RTINTdYtaC5rHZ',
            secretAccessKey: '14yGhnrcfiefBaQbga55pkNBMvU5StSO',
          }});
      
        const input = {
          MaxBuckets: Number("int"),
          ContinuationToken: "STRING_VALUE",
        };
      
        const command = new ListBucketsCommand(input);
        const response = await client.send(command);

        console.log(response);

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
  });

  useEffect(() => {
    try {
      // const client = new S3Client({    
      //   region: "REGION",
      //   endpoint: 'http://localhost:9000',
      //   credentials: {
      //     accessKeyId: 'k1RTINTdYtaC5rHZ',
      //     secretAccessKey: '14yGhnrcfiefBaQbga55pkNBMvU5StSO',
      //   }});
    
      // const input = {
      //   MaxBuckets: Number("int"),
      //   ContinuationToken: "STRING_VALUE",
      // };
    
      // const command = new ListBucketsCommand(input);
      
      // const response = client.send(command);
      // console.log(response);

      // const objCommand = new ListObjectsCommand({ Bucket: "firstbucket", Delimiter: "|",
      // EncodingType: "url",
      // Marker: "M",
      // Prefix: "P_",
      // RequestPayer: "requester",
      // ExpectedBucketOwner: "firstbucket"});

      // const objResponse = client.send(objCommand);//.then(({ Contents }) => setObjects(Contents || []));

      // console.log(objResponse);    
    } catch (e) {
      console.log(e);
      alert(e);
    }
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
    </div>
  </>
};
