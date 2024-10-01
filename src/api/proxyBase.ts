const BASE_URL = '/api';
export abstract class ProxyBase {    
  protected createRequestOptions(method: string = 'GET') {
    const options: RequestInit = {
      mode: 'cors',
      method: method,
      headers: {
        'Content-Type': 'application/json',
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
}