import { keyCloakService } from "@core/auth";
import { Buffer } from "buffer";

export const BASE_URL = "/api";

export interface ResponseResult<T> {
  data: T | undefined;
  success: boolean;
  message?: string;
  resultType: ResponseResultType;
}

export enum ResponseResultType {
  Success,
  NotFound,
  EmptyData,
  Error,
  Forbidden 
}

export interface PaginationResult<T> { 
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  items: T[];
}

export abstract class ProxyBase {
  protected createRequestOptions(method = "GET"): RequestInit {
    let headers: HeadersInit | undefined;

    if (process.env.REACT_APP_AUTH === "keys") {
      headers = {
        "Content-Type": "application/json",
        "X-DS3FS-AUTH": this.createSecretKeysAuthHeader(),
      };
    } else {
      headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${keyCloakService.token}`,
      };
    }

    // eslint-disable-next-line no-undef
    const options: RequestInit = {
      mode: "cors",
      method: method,
      headers: headers,
    };
    return options;
  }

  protected createUrl(url: string, withVersion = true) {
    if (!url.startsWith("/")) {
      url = `/${url}`;
    }

    let version = "";
    if (withVersion) {
      version = "v1";
      if (process.env.REACT_APP_AUTH === "keys") {
        version = "v2";
      }
    }

    return `${BASE_URL}/${version}${url}`;
  }

  protected async getResponseData<T>(
    response: Response
  ): Promise<ResponseResult<T>> {
    if (!response || response.status === 204) {
      return {
        data: undefined, success: false, resultType: ResponseResultType.EmptyData
      };
    }

    if (!response || response.status === 403) {
      return {
        data: undefined, success: false, resultType: ResponseResultType.Forbidden
      };
    }

    if (response.ok) {
      return {
        data: (await response.json()) as T, success: true, resultType: ResponseResultType.Success
      };
    } else {
      return {
        success: false,
        message: response.statusText,
        data: undefined,
        resultType: response.status === 404 ? ResponseResultType.NotFound : ResponseResultType.Error
      };
    }
  }

  protected getErrorResult<T>(error: string): ResponseResult<T> {
    return { success: false, message: error, data: undefined, resultType: ResponseResultType.Error };
  }

  private createSecretKeysAuthHeader(): string {
    return Buffer.from(
      JSON.stringify({
        accessKey: process.env.REACT_APP_MINIO_ACCESS_KEY,
        secretKey: process.env.REACT_APP_MINIO_SECRET_KEY,
      })
    ).toString("base64");
    //return `${process.env.REACT_APP_MINIO_ACCESS_KEY},${process.env.REACT_APP_MINIO_SECRET_KEY}`;
  }

  public getHeader(): { header: string; value: string } {
    if (process.env.REACT_APP_AUTH === "keys") {
      return {
        header: "X-DS3FS-AUTH",
        value: this.createSecretKeysAuthHeader(),
      };
    } else {
      return {
        header: "Authorization",
        value: `Bearer ${keyCloakService.token}`,
      };
    }
  }

  protected async processResponse(response: Response) {
    if (response.status === 403 || response.status === 401) {
      keyCloakService.processAccessDeniedRequest(response.status);
    }
    return response;
  }
}
