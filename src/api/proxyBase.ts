const BASE_URL = '/api';
export abstract class ProxyBase {    
  protected createRequestOptions(method: string = 'GET') {
    const options: RequestInit = {
      mode: 'cors',
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'X-DS3FS-AUTH': this.createSecretKeysAuthHeader()
      }
    };
    return options;
  }

  protected createUrl(url: string) {
    if (!url || url[0] !== '/') {
      url = `/${url}`
    }
    return `${BASE_URL}${url}`;
  }

  private createSecretKeysAuthHeader(): string {
    return `${process.env.REACT_APP_MINIO_ACCESS_KEY},${process.env.REACT_APP_MINIO_SECRET_KEY}`;
  }
}