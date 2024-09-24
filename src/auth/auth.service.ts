import { ProxyBase } from "../api/proxyBase";
import { AuthData } from "./model/authData";

export class AuthService extends ProxyBase {
  public authUser(): Promise<AuthData> {
    const promise = new Promise<AuthData>((resolve) => {
      setTimeout(() => {
        resolve({        
          accessKey: "C3HVHGBXznYRsB8F",
          secretKey: "M4yA6HehyajQGWtYk4tD7t76DIfNhGTq"        
        });
      }, 1000);
    })
    return promise;
  }
}

export const authService: AuthService = new AuthService();