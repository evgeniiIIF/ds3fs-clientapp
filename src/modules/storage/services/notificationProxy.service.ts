import { authService } from "@core/auth";
import { NotificationCategories, NotificationConnectEvent, NotificationEvent, NotificationEvents, Subscribtions, Subscription } from "@storage/slices/notifications/notifications-types";
import i18next from "i18next";
import Cookies from "universal-cookie";

export class NotificationsProxyService {
  private token = undefined;

  private async checkResponse<T>(res: Response): Promise<T> {
    if (!res.ok) return Promise.reject(`Error ${res.status}`);

    if (res.status === 204) return res.ok as T;

    return res.json();
  };

  private async checkAuth() {
    const cookie = new Cookies(null, { path: "/" });
    this.token = cookie.get("tingToken");

    if (!this.token) {
      await authService.loadNotificationToken();
      this.token = cookie.get("tingToken");
    }
  }

  private async request<T = unknown>(
    endpoint: string,
    options: RequestInit | undefined = undefined,
    searchParams?: object
  ) {
    if (!process.env.REACT_APP_TING_BASE_URL) {
      throw new Error("Notification base URL is undefined");
    }

    const url = new URL(`${process.env.REACT_APP_TING_BASE_URL}/${endpoint}`);
    if (searchParams) {
      Object.entries(searchParams).forEach(([key, value]) => {
        if (value !== undefined) url.searchParams.set(key, value);
      });
    }

    const res = await fetch(url.toString(), options);
    return await this.checkResponse<T>(res);
  }

  private async createRequestOptions(method = "GET", body?: object): Promise<RequestInit> {
    await this.checkAuth();

    const options: RequestInit = {
      mode: "cors",
      method: method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.token}`,
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    } else if (method === "DELETE") {
      options.body = "{}";
    }

    return options;
  }

  public async getEvents(pageIndex?: number, pageSize?: number) {
    const options = await this.createRequestOptions("GET");
    const response = await this.request<NotificationEvents>(`event/query/${i18next.language}`, options, {
      pageIndex,
      pageSize
    });

    return response;
  }

  public async getSubscriptions(limit?: number, offset?: number) {
    const options: RequestInit = await this.createRequestOptions("GET");
    const response = await this.request<Subscribtions>("subscription/query/", options, {
      limit,
      offset
    });

    return response;
  }

  public async createSubscription(objectId: string, name: string, events: NotificationEvent[], category: NotificationCategories) {
    if (!events.length) throw new Error("Events is empty");

    let addEvents: {
      eventId: number,
      channel: string
    }[] = [];

    events.forEach(evt => {
      addEvents.push({
        eventId: evt.id,
        channel: "push"
      });
    });

    const options: RequestInit = await this.createRequestOptions("POST", {
      objectId,
      name,
      events: {
        add: addEvents
      },
      category,
    });

    return await this.request<Subscription>("subscription/", options);
  }

  public async deleteSubscription(subscriptionId: number) {
    const options: RequestInit = await this.createRequestOptions("DELETE");
    return await this.request<boolean>(`subscription/${subscriptionId}`, options);
  }

  public async updateSubscription(subscriptionId: number, events: { add?: NotificationConnectEvent[], remove?: number[] }) {
    if (!events.add?.length && !events.remove?.length) throw new Error("Events is empty");

    const options: RequestInit = await this.createRequestOptions("PATCH", { events });

    return await this.request<Subscription>(`subscription/${subscriptionId}`, options);
  }
}

export const notificationProxyService = new NotificationsProxyService();