import { IFilters } from "@activityLog/components/ActivityLog/ActivityLog";
import { FolderLogModel } from "@activityLog/models/log.model";
import { PaginationResult, ProxyBase, ResponseResult } from "@core/api";
import { keyCloakService } from "@core/auth";

export class ActivityLogService extends ProxyBase {
  async getObjectLogs(
    isFolder: boolean,
    bucketId: string,
    folderId: string,
    filters: IFilters,
    pageIndex: number,
    pageSize: number = 50
  ): Promise<ResponseResult<PaginationResult<FolderLogModel>>> {
    await keyCloakService.checkAuth();

    const { users, operationName, date, includeChilds } = filters

    const params = new URLSearchParams({
      bucketId,
      folderId,
      IncludeChilds: String(includeChilds),
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    });

    if (users?.length) {
      users.forEach(userId => {
        params.append("users", userId);
      });
    }
    if (operationName) params.append('operationName', operationName);
    if (date.startDate) params.append('startDate', date.startDate.toISOString());
    if (date.endDate) params.append('endDate', date.endDate.toISOString());

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(`logs/${isFolder ? "folder" : "bucket"}?${params.toString()}`),
      options
    )
      .then(res => {
         return this.getResponseData<PaginationResult<FolderLogModel>>(res);
      })
      .catch(e => {
        return this.getErrorResult<PaginationResult<FolderLogModel>>(e.message);
      });

    return response;
  }
}

export const activityLogService: ActivityLogService = new ActivityLogService();