import { ProxyBase } from "@core/api";
import { NotificationEvents } from "@storage/slices/notifications/notifications-types";

export class NotificationsService extends ProxyBase {
  public async getEvents(pageIndex?: number, pageSize?: number): Promise<NotificationEvents> {

    const options: RequestInit = this.createRequestOptions();
    const url = new URL(`${window.location.origin}${this.createUrl("Notifications/events")}`);

    if (pageIndex !== undefined) url.searchParams.set("pageIndex", pageIndex.toString());
    if (pageSize !== undefined) url.searchParams.set("pageSize", pageSize.toString());

    const response = await fetch(url.toString(), options)
      .then((response) => {
        return this.getResponseData(response);
      })
      .catch(() => {
        return this.getErrorResult("error");
      });

    return response.data as NotificationEvents;
  }
}

export const notificationService = new NotificationsService();