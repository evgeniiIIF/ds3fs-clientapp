import { ProxyBase } from "../api/proxyBase";
import { AuthData } from "./model/authData";

export class AuthService extends ProxyBase {
  public authUser(): Promise<AuthData> {
    const promise = new Promise<AuthData>((resolve) => {
      setTimeout(() => {
        resolve({        
          accessKey: "C3HVHGBXznYRsB8F",
          secretKey: "M4yA6HehyajQGWtYk4tD7t76DIfNhGTq",
          // keycloak: {
          //   url: 'http://localhost:8087/',
          //   realm: 'master',
          //   clientId: 'djem'            
          // }
          keycloak: {
            url: 'http://djemsolutions.com:11752/',
            realm: 'Djems',
            clientId: 'minio-client'            
          }          
        });
      }, 500);
    })
    return promise;
  }
}

export const authService: AuthService = new AuthService();