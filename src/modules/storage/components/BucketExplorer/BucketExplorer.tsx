import { SimpleTreeView, TreeItem } from '@mui/x-tree-view';
import { FC, useState } from 'react';
import mc from '../../services/storage.service';

export interface IBucketExplorerProps {}

export const BucketExplorer: FC<IBucketExplorerProps> = () => {
  const [buckets, setBuckets] = useState([]);

  const getBuckets = async () => {
    const res = await mc.listBuckets() as any;
    setBuckets(res);
  };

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
  </>;
};
