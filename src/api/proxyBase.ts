import { keyCloakService } from "../auth/keyCloak.service";

const BASE_URL = '/api/';
export abstract class ProxyBase {
  protected createRequestOptions(method: string = 'GET') {    
    let headers = {};

    console.log(process.env);

    if (process.env.REACT_APP_AUTH === 'keys') {
      headers = {
        'Content-Type': 'application/json',
        'X-DS3FS-AUTH': this.createSecretKeysAuthHeader()
      }
    } else {
      headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${keyCloakService.token}`,
      }
    }

    const options: RequestInit = {
      mode: 'cors',
      method: method,
      headers: headers
    };
    return options;
  }

  protected createUrl(url: string) {
    if (!url || url[0] !== '/') {
      url = `/${url}`
    }

    let version = 'v1';
    if (process.env.REACT_APP_AUTH === 'keys') {
      version = 'v2';
    }

    const result = `${BASE_URL}${version}${url}`;
    return result;
  }

  protected async getResponseData<T>(response: Response): Promise<ResponseResult<T>> {
    if (response.ok) {
      return { data: await response.json() as T, success: true } ;
    } else {
      return { success: false, message: response.statusText, data: undefined };
    }
  }

  protected getErrorResult<T>(error: string): ResponseResult<T> {
    return { success: false, message: error, data: undefined };
  }

  private createSecretKeysAuthHeader(): string {
    return `${process.env.REACT_APP_MINIO_ACCESS_KEY},${process.env.REACT_APP_MINIO_SECRET_KEY}`;
  }  
}

export interface ResponseResult<T> {
  data: T | undefined;
  success: boolean;
  message?: string;
}