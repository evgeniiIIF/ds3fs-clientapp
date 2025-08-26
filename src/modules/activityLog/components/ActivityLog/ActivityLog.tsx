import { activityLogService } from "@activityLog/services/ActivityLog.service";
import { createClassName } from "@share/helpers/styles.helper";
import { getCurrentFolder } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { useAppSelector } from "@storage/slices/store";
import { useInfiniteScroll } from "@share/hooks/useInfiniteScroll";
import { useCallback, useState } from "react";
import "./ActivityLog.scss";
import { BucketTreeFolder } from "@storage/models";
import { FolderLogModel, LogEventType } from "@activityLog/models/log.model";
import { dateConverting, formatDateRelative, getFolderPrefixWithoutLastSlash } from "@share/helpers";
import { useBucketName } from "@storage/hooks/useBucket";
import { ActivityLogHeader } from "../ActivityLogHeader/ActivityLogHeader";
import { ActivityLogContent } from "../ActivityLogContent/ActivityLogContent";

const cssRootName = "activity-log";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export interface ILogGroup {
  date: string;
  formattedDate: string;
  logs: FolderLogModel[];
}

export interface IFilters {
  users: string[] | null;
  operationName: LogEventType | null;
  date: { startDate: Date | null; endDate: Date | null };
  includeChilds: boolean;
}

const defaultFilters: IFilters = {
  users: null,
  operationName: null,
  date: { startDate: null, endDate: null },
  includeChilds: false,
};

const objectIsBucket = (folder: BucketTreeFolder | null) => {
  return !folder || folder.prefix === "/" || folder.prefix === "";
};

export const ActivityLog = () => {
  const selectedFolder: BucketTreeFolder = useAppSelector(getCurrentFolder);
  const { id: bucketId } = useAppSelector(state => state.bucketObjects.bucketTree);
  const bucketName = useBucketName();
  const [filters, setFilters] = useState<IFilters>(defaultFilters);

  const isBucket = objectIsBucket(selectedFolder);
  const objectName = !isBucket ? (selectedFolder?.name ?? "") : bucketName;
  const description = !isBucket ? getFolderPrefixWithoutLastSlash(selectedFolder?.prefix ?? "") : bucketName;
  const hasChildren = !!selectedFolder.folders.length;

  const groupLogs = (logs: FolderLogModel[]): ILogGroup[] => {
    const groupsMap: Record<string, ILogGroup> = {};

    logs.forEach(log => {
      const localDate = dateConverting(new Date(log.createdDate));

      if (!groupsMap[localDate]) {
        groupsMap[localDate] = {
          date: localDate,
          formattedDate: formatDateRelative(localDate),
          logs: []
        };
      }
      groupsMap[localDate].logs.push(log);
    });

    return Object.values(groupsMap).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  };


  const loadLogs = useCallback(
    async (page: number) => {
      const response = await activityLogService.getObjectLogs(!isBucket, bucketId, selectedFolder.id, filters, page);

      if (!response.data) {
        throw new Error();
      }
      
      return response.data;
    },
    [bucketId, selectedFolder.id, filters, isBucket]
  );

  const { items: logs, loading, isInitialLoad, containerRef, error, retry } = useInfiniteScroll<FolderLogModel>({
    loadMore: loadLogs,
    threshold: 300,
    resetTrigger: JSON.stringify({ folderId: selectedFolder.id, filters }),
  });

  const logGroups = groupLogs(logs);

  return (
    <div className={cn()}>
      <ActivityLogHeader hasChildren={hasChildren} filters={filters} setFilters={setFilters} isBucket={isBucket} objectName={objectName} description={description}/>
      <ActivityLogContent logGroups={logGroups} innerRef={containerRef} loading={loading} isInitialLoad={isInitialLoad} error={error} retry={retry}/>
    </div>
  );
};