import { KeyCloakData } from "./keyCloakData";

export interface AuthData {
  accessKey?: string;
  secretKey?: string;
  keycloak: KeyCloakData;
}
